-- Regra única de dia de trabalho x folga, usada por Minha Escala, Folha de Ponto e alertas.
-- Espelhada em src/utils/diaDeTrabalho.ts (mesmos casos testados nos dois lados).
CREATE OR REPLACE FUNCTION public.dia_de_trabalho(p_jornada text, p_inicio date, p_data date)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT CASE lower(coalesce(p_jornada, ''))
    WHEN '12x36' THEN ((((p_data - coalesce(p_inicio, p_data)) % 2) + 2) % 2) = 0
    WHEN '24x48' THEN ((((p_data - coalesce(p_inicio, p_data)) % 3) + 3) % 3) = 0
    WHEN '24x72' THEN ((((p_data - coalesce(p_inicio, p_data)) % 4) + 4) % 4) = 0
    WHEN '4x2'   THEN ((((p_data - coalesce(p_inicio, p_data)) % 6) + 6) % 6) < 4
    WHEN '6x1'   THEN ((((p_data - coalesce(p_inicio, p_data)) % 7) + 7) % 7) <> 6
    WHEN '44h_8h_segsab' THEN extract(dow FROM p_data) BETWEEN 1 AND 6
    WHEN '44h_8h_segsex_4h_sab' THEN extract(dow FROM p_data) BETWEEN 1 AND 6
    WHEN '36h_6h_seg_sab' THEN extract(dow FROM p_data) BETWEEN 1 AND 6
    ELSE extract(dow FROM p_data) BETWEEN 1 AND 5  -- 5x2 / 40h_8h_segsex / não informado
  END
$$;
GRANT EXECUTE ON FUNCTION public.dia_de_trabalho(text, date, date) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.gerar_folha_ponto_mensal(p_funcionario_id uuid, p_mes integer, p_ano integer)
 RETURNS TABLE(funcionario_nome text, funcionario_cpf character varying, funcionario_funcao text, funcionario_escala_nome text, funcionario_escala_entrada time without time zone, funcionario_escala_saida time without time zone, dia integer, data date, entrada time without time zone, intervalo_inicio time without time zone, intervalo_fim time without time zone, saida time without time zone, horas_trabalhadas text, horas_extras_diurnas text, horas_extras_noturnas text, faltas boolean, abonos boolean, observacoes text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  dias_no_mes int; dia_atual int; data_atual date; fr RECORD; er RECORD; vig RECORD; registro_record RECORD;
  afastamento_exists boolean; calc_horas_trabalhadas text; calc_horas_extras_diurnas text; calc_horas_noturnas text;
  calc_faltas boolean; calc_abonos boolean; dia_semana int; deve_trabalhar boolean; jornada text; data_vigencia date;
  eff_intervalo_inicio time; eff_intervalo_fim time; pausas_total interval; bruto interval; liquido interval;
  excedente interval; extras_int interval; tem_escala boolean;
BEGIN
  SELECT f.nome_completo, f.cpf, f.funcao, f.data_admissao, f.data_desligamento INTO fr
  FROM funcionarios f WHERE f.id = p_funcionario_id;
  IF NOT FOUND THEN RETURN; END IF;
  dias_no_mes := EXTRACT(DAY FROM (DATE_TRUNC('month', make_date(p_ano, p_mes, 1)) + interval '1 month' - interval '1 day'));

  FOR dia_atual IN 1..dias_no_mes LOOP
    data_atual := make_date(p_ano, p_mes, dia_atual);
    calc_horas_trabalhadas := '00:00:00'; calc_horas_extras_diurnas := '00:00:00'; calc_horas_noturnas := '00:00:00';
    calc_faltas := false; calc_abonos := false; excedente := interval '0';
    dia_semana := EXTRACT(DOW FROM data_atual);
    deve_trabalhar := false;

    -- Escala vigente NESTE dia
    SELECT * INTO vig FROM escala_vigente_em(p_funcionario_id, data_atual);
    er := NULL;
    IF vig.escala_id IS NOT NULL THEN
      SELECT e.nome AS escala_nome, e.entrada AS escala_entrada, e.saida AS escala_saida,
             e.intervalo_inicio AS escala_intervalo_inicio, e.intervalo_fim AS escala_intervalo_fim, e.jornada_trabalho,
             COALESCE(e.intervalo_pre_assinalado, false) AS intervalo_pre_assinalado, COALESCE(e.intervalo_minutos, 60) AS intervalo_minutos
      INTO er FROM escalas e WHERE e.id = vig.escala_id;
    END IF;
    tem_escala := vig.escala_id IS NOT NULL AND er.escala_nome IS NOT NULL;

    IF tem_escala THEN
      jornada := er.jornada_trabalho;
      data_vigencia := COALESCE(vig.inicio_periodo, data_atual);
      deve_trabalhar := public.dia_de_trabalho(jornada, data_vigencia, data_atual);
    END IF;
    IF fr.data_desligamento IS NOT NULL AND data_atual > fr.data_desligamento THEN deve_trabalhar := false; END IF;

    registro_record := NULL;
    SELECT rp.entrada, rp.intervalo_inicio, rp.intervalo_fim, rp.saida, rp.observacoes, rp.intervalos_pausas
    INTO registro_record FROM registros_ponto rp WHERE rp.funcionario_id = p_funcionario_id AND rp.data = data_atual LIMIT 1;

    SELECT EXISTS(SELECT 1 FROM afastamentos a WHERE a.funcionario_id = p_funcionario_id
      AND data_atual BETWEEN a.data_inicio AND COALESCE(a.data_fim, a.data_inicio)) INTO afastamento_exists;

    eff_intervalo_inicio := registro_record.intervalo_inicio;
    eff_intervalo_fim := registro_record.intervalo_fim;
    IF tem_escala AND er.intervalo_pre_assinalado THEN
      eff_intervalo_inicio := er.escala_intervalo_inicio; eff_intervalo_fim := er.escala_intervalo_fim;
    END IF;

    IF registro_record.observacoes ILIKE '%abono%' THEN calc_abonos := true;
    ELSIF registro_record.observacoes ILIKE '%falta%' THEN calc_faltas := true;
    ELSIF afastamento_exists THEN calc_abonos := true;
    ELSIF registro_record.entrada IS NOT NULL AND registro_record.saida IS NOT NULL THEN
      BEGIN
        IF registro_record.saida < registro_record.entrada THEN
          bruto := ('2000-01-02'::date + registro_record.saida) - ('2000-01-01'::date + registro_record.entrada);
        ELSE bruto := registro_record.saida - registro_record.entrada; END IF;
        IF tem_escala AND er.intervalo_pre_assinalado AND er.escala_intervalo_inicio IS NOT NULL AND er.escala_intervalo_fim IS NOT NULL THEN
          IF er.escala_intervalo_fim < er.escala_intervalo_inicio THEN
            liquido := bruto - (('2000-01-02'::date + er.escala_intervalo_fim) - ('2000-01-01'::date + er.escala_intervalo_inicio));
          ELSE liquido := bruto - (er.escala_intervalo_fim - er.escala_intervalo_inicio); END IF;
        ELSIF registro_record.intervalos_pausas IS NOT NULL AND jsonb_typeof(registro_record.intervalos_pausas) = 'array'
              AND jsonb_array_length(registro_record.intervalos_pausas) > 0 THEN
          pausas_total := public.somar_pausas(registro_record.intervalos_pausas);
          liquido := bruto - pausas_total;
          IF tem_escala AND pausas_total > make_interval(mins => er.intervalo_minutos) THEN
            excedente := pausas_total - make_interval(mins => er.intervalo_minutos);
          END IF;
        ELSE
          liquido := public.calcular_horas_trabalhadas(registro_record.entrada, registro_record.saida, registro_record.intervalo_inicio, registro_record.intervalo_fim);
        END IF;
        IF liquido < interval '0' THEN liquido := interval '0'; END IF;
        calc_horas_trabalhadas := liquido::text;
      EXCEPTION WHEN OTHERS THEN calc_horas_trabalhadas := '00:00:00'; END;
      IF tem_escala THEN
        BEGIN
          SELECT COALESCE(public.calcular_horas_extras_diurnas(registro_record.entrada, eff_intervalo_inicio, eff_intervalo_fim,
                 registro_record.saida, er.escala_entrada, er.escala_saida), interval '0') INTO extras_int;
          extras_int := extras_int - excedente;
          IF extras_int < interval '0' THEN extras_int := interval '0'; END IF;
          calc_horas_extras_diurnas := extras_int::text;
        EXCEPTION WHEN OTHERS THEN calc_horas_extras_diurnas := '00:00:00'; END;
      END IF;
      BEGIN
        SELECT COALESCE(public.calcular_horas_noturnas(registro_record.entrada, registro_record.saida, eff_intervalo_inicio, eff_intervalo_fim)::text, '00:00:00')
        INTO calc_horas_noturnas;
      EXCEPTION WHEN OTHERS THEN calc_horas_noturnas := '00:00:00'; END;
    ELSIF deve_trabalhar AND registro_record.entrada IS NULL AND registro_record.saida IS NULL THEN
      calc_faltas := true;
    END IF;

    funcionario_nome := fr.nome_completo; funcionario_cpf := fr.cpf; funcionario_funcao := fr.funcao;
    funcionario_escala_nome := CASE WHEN tem_escala THEN er.escala_nome ELSE 'Sem escala registrada' END;
    funcionario_escala_entrada := CASE WHEN tem_escala THEN er.escala_entrada END;
    funcionario_escala_saida := CASE WHEN tem_escala THEN er.escala_saida END;
    dia := dia_atual; data := data_atual;
    entrada := registro_record.entrada; intervalo_inicio := eff_intervalo_inicio; intervalo_fim := eff_intervalo_fim;
    saida := registro_record.saida;
    horas_trabalhadas := calc_horas_trabalhadas; horas_extras_diurnas := calc_horas_extras_diurnas;
    horas_extras_noturnas := calc_horas_noturnas; faltas := calc_faltas; abonos := calc_abonos;
    observacoes := registro_record.observacoes;
    RETURN NEXT;
  END LOOP;
END $function$;

CREATE OR REPLACE FUNCTION public.preencher_horarios_por_escala(p_funcionario_id uuid, p_data_inicio date, p_data_fim date)
 RETURNS TABLE(data date, entrada time without time zone, intervalo_inicio time without time zone, intervalo_fim time without time zone, saida time without time zone, deve_trabalhar boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_func RECORD; v_data_atual date; v_vig RECORD; v_trab boolean;
  v_ii time; v_if time;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.funcionarios f WHERE f.id = p_funcionario_id) THEN
    RAISE EXCEPTION 'Funcionário ou escala não encontrados';
  END IF;
  v_data_atual := p_data_inicio;
  WHILE v_data_atual <= p_data_fim LOOP
    SELECT * INTO v_vig FROM public.escala_vigente_em(p_funcionario_id, v_data_atual);
    v_func := NULL;
    IF v_vig.escala_id IS NOT NULL THEN
      SELECT e.nome AS escala_nome, e.entrada AS escala_entrada, e.saida AS escala_saida,
             e.intervalo_inicio AS escala_intervalo_inicio, e.intervalo_fim AS escala_intervalo_fim,
             COALESCE(e.jornada_trabalho, '') AS jornada, COALESCE(e.intervalo_pre_assinalado, false) AS pre
      INTO v_func FROM public.escalas e WHERE e.id = v_vig.escala_id;
    END IF;

    IF v_func IS NULL THEN
      -- dia sem escala registrada: não é dia de trabalho nem gera falta
      RETURN QUERY SELECT v_data_atual, NULL::time, NULL::time, NULL::time, NULL::time, FALSE;
    ELSE
      v_trab := public.dia_de_trabalho(v_func.jornada, COALESCE(v_vig.inicio_periodo, v_data_atual), v_data_atual);
      IF v_trab THEN
        v_ii := NULL; v_if := NULL;
        IF v_func.pre THEN
          v_ii := v_func.escala_intervalo_inicio; v_if := v_func.escala_intervalo_fim;
          IF v_ii IS NULL OR v_if IS NULL THEN
            SELECT ia.intervalo_inicio, ia.intervalo_fim INTO v_ii, v_if
              FROM public.inserir_intervalo_automatico(p_funcionario_id, v_data_atual, v_func.escala_entrada, v_func.escala_saida) ia;
          END IF;
        END IF;
        RETURN QUERY SELECT v_data_atual, v_func.escala_entrada, v_ii, v_if, v_func.escala_saida, TRUE;
      ELSE
        RETURN QUERY SELECT v_data_atual, NULL::time, NULL::time, NULL::time, NULL::time, FALSE;
      END IF;
    END IF;
    v_data_atual := v_data_atual + 1;
  END LOOP;
END $function$;