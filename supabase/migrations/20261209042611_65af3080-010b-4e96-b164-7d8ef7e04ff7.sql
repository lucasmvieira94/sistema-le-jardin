CREATE OR REPLACE FUNCTION public.portal_identificacao_funcionario(p_funcionario_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_atual uuid := public.portal_funcionario_atual(); v_result jsonb;
BEGIN
  IF v_atual IS NULL OR v_atual IS DISTINCT FROM p_funcionario_id THEN
    RAISE EXCEPTION 'Sessão inválida. Digite seu código novamente.' USING ERRCODE='42501';
  END IF;
  SELECT jsonb_build_object('biometria_facial', f.biometria_facial, 'exigir_biometria', coalesce(f.exigir_biometria,true), 'tenant_id', f.tenant_id)
  INTO v_result FROM public.funcionarios f WHERE f.id = v_atual AND f.ativo;
  IF v_result IS NULL THEN RAISE EXCEPTION 'Funcionário inativo ou não encontrado.' USING ERRCODE='42501'; END IF;
  RETURN v_result;
END;
$$;
REVOKE ALL ON FUNCTION public.portal_identificacao_funcionario(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.portal_identificacao_funcionario(uuid) TO anon, authenticated, service_role;