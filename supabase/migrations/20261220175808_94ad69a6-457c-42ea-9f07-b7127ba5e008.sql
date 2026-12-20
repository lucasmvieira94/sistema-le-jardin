CREATE OR REPLACE FUNCTION public.incidente_contexto(OUT func_id uuid, OUT gestor_id uuid, OUT inst_id uuid, OUT nome_pessoa text, OUT papel_assinatura text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_func uuid;
BEGIN
  -- Gestão (e-mail e senha): acompanha e opera, mas não assina (papel nulo).
  IF v_uid IS NOT NULL AND public.eh_gestor(v_uid) THEN
    gestor_id := v_uid;
    inst_id := public.get_current_tenant_id();
    papel_assinatura := NULL;
    SELECT COALESCE(NULLIF(btrim(u.raw_user_meta_data ->> 'nome'), ''), split_part(u.email, '@', 1))
      INTO nome_pessoa FROM auth.users u WHERE u.id = v_uid;
    nome_pessoa := COALESCE(nome_pessoa, 'Gestão');
    RETURN;
  END IF;
  v_func := public.portal_funcionario_atual();
  IF v_func IS NULL OR NOT ('intercorrencias' = ANY(COALESCE(public.modulos_funcionario(v_func), '{}'))) THEN
    RAISE EXCEPTION 'Acesso às intercorrências não autorizado' USING ERRCODE = '42501';
  END IF;
  -- A função no evento vem do cargo: responsável técnica, enfermagem ou cuidadora.
  SELECT f.id, f.tenant_id, f.nome_completo,
         CASE WHEN c.nome ILIKE '%respons%t_cnic%' OR upper(btrim(c.nome)) = 'RT' THEN 'RESPONSAVEL_TECNICA'
              WHEN c.nome ILIKE '%enferm%' THEN 'TECNICA_ENFERMAGEM_RESP'
              ELSE 'CUIDADORA_TESTEMUNHA' END
    INTO func_id, inst_id, nome_pessoa, papel_assinatura
    FROM public.funcionarios f LEFT JOIN public.cargos c ON c.id = f.cargo_id
   WHERE f.id = v_func AND f.ativo IS NOT FALSE;
  IF func_id IS NULL THEN
    RAISE EXCEPTION 'Acesso às intercorrências não autorizado' USING ERRCODE = '42501';
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.incidente_contexto() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.incidente_assinar(p_id uuid, p_device text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record; v_em timestamptz := clock_timestamp(); v_hash text;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  IF c.func_id IS NULL OR c.papel_assinatura IS NULL THEN
    RAISE EXCEPTION 'A assinatura é feita pelo profissional com o próprio código de 4 dígitos' USING ERRCODE = '42501';
  END IF;
  PERFORM public.incidente_travar(p_id, c.inst_id, ARRAY['PENDING_SIGNATURES']);
  IF EXISTS (SELECT 1 FROM public.incident_signatures s WHERE s.incident_id = p_id AND s.funcionario_id = c.func_id) THEN
    RAISE EXCEPTION 'Você já assinou esta intercorrência' USING ERRCODE = 'P0001';
  END IF;
  v_hash := upper(encode(sha256(convert_to(p_id::text || c.func_id::text || public.incidente_ts(v_em), 'UTF8')), 'hex'));
  INSERT INTO public.incident_signatures (incident_id, funcionario_id, user_id, signer_name, role_at_event, signed_at, signature_hash, device_info)
  VALUES (p_id, c.func_id, NULL, c.nome_pessoa, c.papel_assinatura, v_em, v_hash, left(p_device, 300));
  RETURN jsonb_build_object('papel', c.papel_assinatura, 'assinado_em', v_em, 'hash', v_hash);
END $$;
GRANT EXECUTE ON FUNCTION public.incidente_assinar(uuid, text) TO anon, authenticated;

ALTER FUNCTION public.incidente_ts(timestamptz) SET search_path = public;

INSERT INTO public.cargos (tenant_id, nome, descricao, modulos, ativo)
SELECT 'e33e7b6a-477b-4d20-866c-2020c93287cd', 'Responsável Técnica', 'Assina intercorrências de saúde como responsável técnica', c.modulos, true
  FROM public.cargos c
 WHERE c.nome = 'Técnico(a) de Enfermagem'
   AND EXISTS (SELECT 1 FROM public.tenants t WHERE t.id = 'e33e7b6a-477b-4d20-866c-2020c93287cd')
   AND NOT EXISTS (SELECT 1 FROM public.cargos x WHERE x.nome = 'Responsável Técnica' AND x.tenant_id = 'e33e7b6a-477b-4d20-866c-2020c93287cd')
 LIMIT 1;