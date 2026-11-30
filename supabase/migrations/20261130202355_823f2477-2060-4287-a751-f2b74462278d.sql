CREATE OR REPLACE FUNCTION public.portal_catalogo_medicamentos()
RETURNS TABLE(id uuid, nome text, dosagem text, forma_farmaceutica text, principio_ativo text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_f uuid; v_t uuid;
BEGIN
  v_f := public.portal_med_funcionario();
  SELECT tenant_id INTO v_t FROM funcionarios WHERE funcionarios.id = v_f;
  RETURN QUERY SELECT m.id, m.nome, m.dosagem, m.forma_farmaceutica, m.principio_ativo
    FROM medicamentos m
    WHERE coalesce(m.ativo,true) AND (m.tenant_id IS NULL OR v_t IS NULL OR m.tenant_id = v_t)
    ORDER BY lower(m.nome) LIMIT 2000;
END $$;

CREATE OR REPLACE FUNCTION public.portal_catalogo_adicionar(p_nome text, p_dosagem text DEFAULT NULL,
  p_forma text DEFAULT NULL, p_principio text DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_f uuid; v_t uuid; v_nome text; v uuid;
BEGIN
  v_f := public.portal_med_funcionario();
  SELECT tenant_id, nome_completo INTO v_t, v_nome FROM funcionarios WHERE funcionarios.id = v_f;
  IF length(coalesce(p_dosagem,'')) > 60 OR length(coalesce(p_forma,'')) > 60 OR length(coalesce(p_principio,'')) > 120 THEN
    RAISE EXCEPTION 'Texto muito longo';
  END IF;
  v := public.portal_med_catalogo(p_nome, v_t, v_nome);
  UPDATE medicamentos SET
    dosagem = coalesce(dosagem, nullif(trim(p_dosagem),'')),
    forma_farmaceutica = coalesce(forma_farmaceutica, nullif(trim(p_forma),'')),
    principio_ativo = coalesce(principio_ativo, nullif(trim(p_principio),''))
  WHERE medicamentos.id = v;
  RETURN v;
END $$;

REVOKE ALL ON FUNCTION public.portal_catalogo_medicamentos() FROM public;
REVOKE ALL ON FUNCTION public.portal_catalogo_adicionar(text,text,text,text) FROM public;
GRANT EXECUTE ON FUNCTION public.portal_catalogo_medicamentos() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.portal_catalogo_adicionar(text,text,text,text) TO anon, authenticated, service_role;