ALTER TABLE public.justificativas_atraso ADD COLUMN IF NOT EXISTS tipo text NOT NULL DEFAULT 'atraso_entrada';

CREATE OR REPLACE FUNCTION public.adicionar_intervalo_automatico()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  escala_entrada time; escala_saida time; escala_intervalo_inicio time; escala_intervalo_fim time;
  escala_intervalo_minutos integer; escala_pre_assinalado boolean; padrao_empresa integer; minutos_intervalo integer;
  jornada_duracao interval; trabalhado interval; hora_inicio_intervalo time; hora_fim_intervalo time;
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.saida IS NULL AND NEW.saida IS NOT NULL THEN
    -- Intervalo da escala é só o padrão: qualquer intervalo manual do dia prevalece.
    IF NEW.intervalo_inicio IS NULL AND NEW.intervalo_fim IS NULL
       AND COALESCE(jsonb_array_length(CASE WHEN jsonb_typeof(NEW.intervalos_pausas::jsonb)='array' THEN NEW.intervalos_pausas::jsonb ELSE '[]'::jsonb END),0) = 0 THEN
      SELECT e.entrada, e.saida, e.intervalo_inicio, e.intervalo_fim, e.intervalo_minutos, COALESCE(e.intervalo_pre_assinalado, false)
      INTO escala_entrada, escala_saida, escala_intervalo_inicio, escala_intervalo_fim, escala_intervalo_minutos, escala_pre_assinalado
      FROM public.escala_vigente_em(NEW.funcionario_id, NEW.data) v JOIN public.escalas e ON e.id = v.escala_id;
      IF NOT COALESCE(escala_pre_assinalado, false) THEN RETURN NEW; END IF;
      IF escala_intervalo_inicio IS NOT NULL AND escala_intervalo_fim IS NOT NULL THEN
        NEW.intervalo_inicio := escala_intervalo_inicio; NEW.intervalo_fim := escala_intervalo_fim;
      ELSE
        SELECT c.intervalo_minimo_minutos INTO padrao_empresa FROM public.configuracoes_empresa c WHERE c.tenant_id = NEW.tenant_id LIMIT 1;
        minutos_intervalo := COALESCE(NULLIF(escala_intervalo_minutos, 0), padrao_empresa, 60);
        IF escala_entrada IS NOT NULL AND escala_saida IS NOT NULL AND NEW.entrada IS NOT NULL THEN
          jornada_duracao := escala_saida - escala_entrada;
          IF jornada_duracao <= interval '0' THEN jornada_duracao := jornada_duracao + interval '24 hours'; END IF;
          trabalhado := NEW.saida - NEW.entrada;
          IF trabalhado < interval '0' THEN trabalhado := trabalhado + interval '24 hours'; END IF;
          IF jornada_duracao > interval '6 hours' THEN
            hora_inicio_intervalo := NEW.entrada + trabalhado / 2 - make_interval(mins => minutos_intervalo / 2);
            hora_fim_intervalo := hora_inicio_intervalo + make_interval(mins => minutos_intervalo);
          ELSIF jornada_duracao > interval '4 hours' THEN
            hora_inicio_intervalo := NEW.entrada + trabalhado / 2 - interval '7.5 minutes';
            hora_fim_intervalo := hora_inicio_intervalo + interval '15 minutes';
          END IF;
          IF hora_inicio_intervalo IS NOT NULL AND hora_fim_intervalo IS NOT NULL THEN
            NEW.intervalo_inicio := hora_inicio_intervalo; NEW.intervalo_fim := hora_fim_intervalo;
          END IF;
        END IF;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END $function$;