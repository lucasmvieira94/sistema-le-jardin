-- Definição única dos horários de plantão (07h diurno, 19h noturno) e da data da ocorrência.
CREATE OR REPLACE FUNCTION public.plantao_horarios() RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT jsonb_build_object('diurno', '07:00', 'noturno', '19:00')
$$;
-- Antes das 07h o plantão noturno que começou na véspera ainda está aberto.
CREATE OR REPLACE FUNCTION public.plantao_noturno_anterior_aberto(_instante timestamp) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT _instante::time < (public.plantao_horarios()->>'diurno')::time
$$;
-- Data à qual pertence a ocorrência do plantão neste instante; NULL = plantão ainda não iniciado.
CREATE OR REPLACE FUNCTION public.plantao_data_ocorrencia(_chave text, _instante timestamp) RETURNS date LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $$
BEGIN
  IF _chave = 'noturno' THEN
    IF public.plantao_noturno_anterior_aberto(_instante) THEN RETURN _instante::date - 1; END IF;
    IF _instante::time < (public.plantao_horarios()->>'noturno')::time THEN RETURN NULL; END IF;
    RETURN _instante::date;
  ELSIF _chave = 'diurno' THEN
    IF _instante::time < (public.plantao_horarios()->>'diurno')::time THEN RETURN NULL; END IF;
    RETURN _instante::date;
  END IF;
  RAISE EXCEPTION 'Plantão inválido';
END $$;
GRANT EXECUTE ON FUNCTION public.plantao_horarios() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.plantao_noturno_anterior_aberto(timestamp) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.plantao_data_ocorrencia(text, timestamp) TO anon, authenticated, service_role;

-- Relógio e horários do servidor para o portal (evita divergência com o relógio do aparelho).
CREATE OR REPLACE FUNCTION public.portal_plantao_atual() RETURNS jsonb LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT jsonb_build_object('agora', now(), 'plantao', public.plantao_horarios())
$$;
GRANT EXECUTE ON FUNCTION public.portal_plantao_atual() TO anon, authenticated, service_role;

DO $migration$
DECLARE src text;
BEGIN
 src := pg_get_functiondef('public.portal_supervisao_painel()'::regprocedure);
 IF position($$(now() AT TIME ZONE 'America/Sao_Paulo')::time < time '07:00'$$ IN src) = 0 OR position($$'dia',d,$$ IN src) = 0 THEN
   RAISE EXCEPTION 'Definição inesperada do painel';
 END IF;
 src := replace(src, $$(now() AT TIME ZONE 'America/Sao_Paulo')::time < time '07:00'$$, $$public.plantao_noturno_anterior_aberto(now() AT TIME ZONE 'America/Sao_Paulo')$$);
 src := replace(src, $$'dia',d,$$, $$'dia',d,'hora',to_char(now() AT TIME ZONE 'America/Sao_Paulo','HH24:MI'),'plantao',public.plantao_horarios(),$$);
 EXECUTE src;

 src := pg_get_functiondef('public.portal_rotinas_listar(uuid,boolean)'::regprocedure);
 IF position($$(now() AT TIME ZONE 'America/Sao_Paulo')::time < time '07:00'$$ IN src) = 0 THEN RAISE EXCEPTION 'Definição inesperada da lista'; END IF;
 src := replace(src, $$(now() AT TIME ZONE 'America/Sao_Paulo')::time < time '07:00'$$, $$public.plantao_noturno_anterior_aberto(now() AT TIME ZONE 'America/Sao_Paulo')$$);
 EXECUTE src;

 -- Folha de ponto: funcionário sem escala no dia não deve quebrar a geração.
 src := pg_get_functiondef('public.gerar_folha_ponto_mensal(uuid,integer,integer)'::regprocedure);
 IF position('tem_escala := vig.escala_id IS NOT NULL AND er.escala_nome IS NOT NULL;' IN src) = 0 THEN RAISE EXCEPTION 'Definição inesperada da folha'; END IF;
 src := replace(src, 'tem_escala := vig.escala_id IS NOT NULL AND er.escala_nome IS NOT NULL;',
   'tem_escala := false; IF vig.escala_id IS NOT NULL THEN tem_escala := er.escala_nome IS NOT NULL; END IF;');
 EXECUTE src;
END $migration$;

CREATE OR REPLACE FUNCTION public.portal_rotina_executar(_id uuid,_chave text,_valor text DEFAULT NULL,_observacao text DEFAULT NULL,_data date DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v uuid; t uuid; r public.cuidados_rotinas; instante timestamp := now() AT TIME ZONE 'America/Sao_Paulo'; hoje date := instante::date; data_ocorrencia date; h time;
BEGIN
 v:=public.portal_cuidados_funcionario(); IF v IS NULL THEN RAISE EXCEPTION 'Acesso ao Portal de Cuidados não autorizado' USING ERRCODE='42501'; END IF;
 SELECT tenant_id INTO t FROM public.funcionarios WHERE id=v;
 SELECT * INTO r FROM public.cuidados_rotinas WHERE id=_id AND tenant_id IS NOT DISTINCT FROM t;
 data_ocorrencia:=hoje;
 IF r.frequencia='plantao' THEN
   IF _chave IS NULL OR _chave NOT IN ('diurno','noturno') THEN RAISE EXCEPTION 'Plantão inválido'; END IF;
   data_ocorrencia := public.plantao_data_ocorrencia(_chave, instante);
   IF data_ocorrencia IS NULL THEN RAISE EXCEPTION 'Plantão % ainda não iniciado', _chave; END IF;
 END IF;
 IF _data IS NOT NULL AND _data<>data_ocorrencia THEN RAISE EXCEPTION 'O plantão mudou. Atualize a lista antes de confirmar'; END IF;
 IF r.id IS NULL OR r.encerrada_em IS NOT NULL OR r.inicio > data_ocorrencia OR (r.fim IS NOT NULL AND r.fim < data_ocorrencia) THEN RAISE EXCEPTION 'Rotina não vigente neste dia/plantão'; END IF;
 IF array_length(r.dias_semana,1)>0 AND NOT (extract(dow FROM data_ocorrencia)::int=ANY(r.dias_semana)) THEN RAISE EXCEPTION 'Rotina não prevista para este dia/plantão'; END IF;
 IF r.tipo='orientacao' THEN RAISE EXCEPTION 'Orientações não exigem registro'; END IF;
 IF r.frequencia='horarios' THEN
   BEGIN h:=_chave::time; EXCEPTION WHEN others THEN RAISE EXCEPTION 'Horário inválido'; END;
   IF h IS NULL OR NOT (h=ANY(r.horarios)) THEN RAISE EXCEPTION 'Horário não previsto'; END IF;
 ELSIF r.frequencia='momento' AND (_chave IS NULL OR _chave<>'dia') THEN RAISE EXCEPTION 'Ocorrência inválida'; END IF;
 IF r.tipo='afericao' AND (_valor IS NULL OR length(btrim(_valor)) NOT BETWEEN 1 AND 40) THEN RAISE EXCEPTION 'Informe o valor aferido'; END IF;
 IF length(COALESCE(_observacao,''))>1000 THEN RAISE EXCEPTION 'Observação muito longa'; END IF;
 INSERT INTO public.cuidados_rotinas_execucoes(rotina_id,data,horario_previsto,chave,feito_por,valor,observacao)
 VALUES(_id,data_ocorrencia,h,_chave,v,nullif(btrim(_valor),''),nullif(btrim(_observacao),''))
 ON CONFLICT(rotina_id,data,chave) DO NOTHING;
 IF NOT FOUND THEN RAISE EXCEPTION 'Esta ocorrência já foi registrada'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.portal_rotina_executar(uuid,text,text,text,date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.portal_rotina_executar(uuid,text,text,text,date) TO anon,authenticated,service_role;