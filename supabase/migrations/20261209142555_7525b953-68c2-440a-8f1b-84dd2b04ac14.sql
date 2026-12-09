CREATE OR REPLACE FUNCTION public.escala_vigente_em(p_funcionario_id uuid, p_data date)
 RETURNS TABLE(escala_id integer, inicio_periodo date)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  -- Portal por PIN (anon): só o dono do passe válido consulta a própria escala.
  IF auth.uid() IS NULL AND current_user <> 'postgres' AND coalesce(auth.role(),'anon') = 'anon' THEN
    IF public.portal_funcionario_atual() IS DISTINCT FROM p_funcionario_id THEN
      RAISE EXCEPTION 'Passe do portal inválido' USING ERRCODE = '42501';
    END IF;
  END IF;
  IF EXISTS (SELECT 1 FROM funcionarios_escalas_historico h WHERE h.funcionario_id = p_funcionario_id) THEN
    RETURN QUERY SELECT h.escala_id, h.data_inicio FROM funcionarios_escalas_historico h
      WHERE h.funcionario_id = p_funcionario_id AND p_data >= h.data_inicio
        AND (h.data_fim IS NULL OR p_data <= h.data_fim)
      LIMIT 1;
  ELSE
    RETURN QUERY SELECT f.escala_id, COALESCE(f.data_inicio_vigencia, f.data_admissao)
      FROM funcionarios f WHERE f.id = p_funcionario_id AND f.escala_id IS NOT NULL;
  END IF;
END $function$;
GRANT EXECUTE ON FUNCTION public.escala_vigente_em(uuid, date) TO anon, authenticated, service_role;