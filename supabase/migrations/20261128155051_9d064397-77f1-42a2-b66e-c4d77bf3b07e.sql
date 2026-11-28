ALTER TABLE public.contracheques ADD COLUMN IF NOT EXISTS tipo text NOT NULL DEFAULT 'mensal';
ALTER TABLE public.contracheques ADD CONSTRAINT contracheques_tipo_check CHECK (tipo IN ('mensal','13_1','13_2'));
ALTER TABLE public.contracheques DROP CONSTRAINT contracheques_tenant_id_funcionario_id_mes_ano_key;
ALTER TABLE public.contracheques ADD CONSTRAINT contracheques_tenant_func_mes_ano_tipo_key UNIQUE (tenant_id, funcionario_id, mes, ano, tipo);

CREATE OR REPLACE FUNCTION public.titulo_contracheque(_tipo text, _mes int, _ano int)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE _tipo
    WHEN '13_1' THEN '13º salário 1ª parcela ' || _ano
    WHEN '13_2' THEN '13º salário 2ª parcela ' || _ano
    ELSE 'Contracheque ' || lpad(_mes::text,2,'0') || '/' || _ano END
$$;

CREATE OR REPLACE FUNCTION public.listar_documentos_funcionario(p_funcionario_id uuid)
 RETURNS TABLE(tipo_documento text, referencia_id uuid, titulo text, subtitulo text, conteudo_html text, arquivo_path text, hash_referencia text, criado_em timestamp with time zone, status text, assinado_em timestamp with time zone, motivo_recusa text, hash_assinatura text, hash_documento text)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  WITH f AS (SELECT id FROM funcionarios WHERE id = p_funcionario_id AND ativo),
  docs AS (
    SELECT 'advertencia'::text t, a.id,
      CASE a.tipo WHEN 'suspensao' THEN 'Suspensão disciplinar' WHEN 'advertencia_verbal' THEN 'Advertência verbal' ELSE 'Advertência escrita' END titulo,
      'Ocorrência em ' || to_char(a.data_ocorrencia::date,'DD/MM/YYYY') sub,
      format('<p><b>Motivo:</b> %s</p><p><b>Descrição:</b> %s</p>%s%s',
        a.motivo, a.descricao,
        CASE WHEN a.dias_suspensao IS NOT NULL THEN format('<p><b>Suspensão:</b> %s dia(s), de %s a %s.</p>', a.dias_suspensao, to_char(a.data_inicio_suspensao::date,'DD/MM/YYYY'), to_char(a.data_fim_suspensao::date,'DD/MM/YYYY')) ELSE '' END,
        CASE WHEN a.observacoes IS NOT NULL THEN format('<p><b>Observações:</b> %s</p>', a.observacoes) ELSE '' END) html,
      NULL::text path, a.hash_verificacao h, a.created_at c
    FROM advertencias_suspensoes a JOIN f ON f.id = a.funcionario_id
    UNION ALL
    SELECT 'advertencia_testemunha', a.id,
      'Testemunha: ' || CASE a.tipo WHEN 'suspensao' THEN 'suspensão disciplinar' WHEN 'advertencia_verbal' THEN 'advertência verbal' ELSE 'advertência escrita' END || ' de ' || fa.nome_completo,
      'Você é testemunha — a medida é para ' || fa.nome_completo,
      format('<p><b>ATENÇÃO: você está assinando apenas como TESTEMUNHA. Esta medida disciplinar NÃO é para você.</b></p><p><b>Colaborador advertido:</b> %s</p><p><b>Ocorrência em:</b> %s</p><p><b>Motivo:</b> %s</p><p><b>Descrição:</b> %s</p>%s',
        fa.nome_completo, to_char(a.data_ocorrencia::date,'DD/MM/YYYY'), a.motivo, a.descricao,
        CASE WHEN a.dias_suspensao IS NOT NULL THEN format('<p><b>Suspensão:</b> %s dia(s), de %s a %s.</p>', a.dias_suspensao, to_char(a.data_inicio_suspensao::date,'DD/MM/YYYY'), to_char(a.data_fim_suspensao::date,'DD/MM/YYYY')) ELSE '' END),
      NULL, NULL, t.created_at
    FROM advertencias_testemunhas t JOIN f ON f.id = t.funcionario_id
    JOIN advertencias_suspensoes a ON a.id = t.advertencia_id
    JOIN funcionarios fa ON fa.id = a.funcionario_id
    UNION ALL
    SELECT 'folha_ponto', fp.id, 'Folha de ponto ' || lpad(fp.mes::text,2,'0') || '/' || fp.ano, 'Espelho mensal de ponto', NULL, fp.path, NULL, fp.created_at
    FROM folhas_ponto fp JOIN f ON f.id = fp.funcionario_id
    UNION ALL
    SELECT 'contracheque', c.id, titulo_contracheque(c.tipo, c.mes, c.ano),
      CASE WHEN c.tipo = 'mensal' THEN 'Recibo de pagamento de salário' ELSE 'Recibo de pagamento do 13º salário' END,
      NULL, c.path, NULL, c.created_at
    FROM contracheques c JOIN f ON f.id = c.funcionario_id
    UNION ALL
    SELECT 'comunicado', d.id, d.titulo,
      CASE d.tipo WHEN 'regimento' THEN 'Regimento interno' WHEN 'politica' THEN 'Política interna' ELSE 'Comunicado' END,
      d.conteudo_html, d.arquivo_path, d.hash_documento, d.created_at
    FROM documentos_internos d, f
    WHERE d.ativo AND (d.funcionario_ids IS NULL OR f.id = ANY(d.funcionario_ids))
  )
  SELECT d.t, d.id, d.titulo, d.sub, d.html, d.path, d.h, d.c,
    COALESCE(s.status, 'pendente'), s.assinado_em, s.motivo_recusa, s.hash_assinatura, s.hash_documento
  FROM docs d
  LEFT JOIN documentos_internos_assinaturas s
    ON s.funcionario_id = p_funcionario_id AND s.tipo_documento = d.t AND s.referencia_id = d.id
  ORDER BY (s.status IS NULL) DESC, d.c DESC
$function$;

CREATE OR REPLACE FUNCTION public.avisar_novo_documento_assinatura()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_tipo text; v_titulo text; v_ids uuid[];
BEGIN
  IF TG_TABLE_NAME = 'advertencias_suspensoes' THEN
    v_tipo := 'advertencia'; v_titulo := 'Advertência/suspensão'; v_ids := ARRAY[NEW.funcionario_id];
  ELSIF TG_TABLE_NAME = 'folhas_ponto' THEN
    IF TG_OP = 'UPDATE' AND NEW.path IS NOT DISTINCT FROM OLD.path THEN RETURN NEW; END IF;
    v_tipo := 'folha_ponto'; v_titulo := 'Folha de ponto ' || lpad(NEW.mes::text,2,'0') || '/' || NEW.ano; v_ids := ARRAY[NEW.funcionario_id];
  ELSIF TG_TABLE_NAME = 'contracheques' THEN
    v_tipo := 'contracheque'; v_titulo := titulo_contracheque(NEW.tipo, NEW.mes, NEW.ano); v_ids := ARRAY[NEW.funcionario_id];
  ELSE
    IF NOT NEW.ativo THEN RETURN NEW; END IF;
    v_tipo := 'comunicado'; v_titulo := NEW.titulo;
    v_ids := COALESCE(NEW.funcionario_ids, ARRAY(SELECT id FROM funcionarios WHERE ativo AND tenant_id IS NOT DISTINCT FROM NEW.tenant_id));
  END IF;
  INSERT INTO avisos_funcionario (funcionario_id, tenant_id, tipo, titulo, mensagem, dados, criado_por)
  SELECT f.id, f.tenant_id, 'novo_documento', 'Novo documento para assinar',
    format('O documento "%s" está disponível para sua assinatura em Meus Documentos. Prazo para assinar: até %s. Leia com atenção e assine ou registre sua discordância.',
      v_titulo, to_char(prazo_assinatura_em(v_tipo, NEW.id, now(), f.id) AT TIME ZONE 'America/Sao_Paulo', 'DD/MM/YYYY "às" HH24:MI')),
    jsonb_build_object('tipo_documento', v_tipo, 'referencia_id', NEW.id, 'etapa', 'publicado'), auth.uid()
  FROM funcionarios f WHERE f.id = ANY(v_ids) AND f.ativo;
  RETURN NEW;
END $function$;

DROP FUNCTION public.get_meus_contracheques(uuid);
CREATE FUNCTION public.get_meus_contracheques(p_funcionario_id uuid)
 RETURNS TABLE(id uuid, mes smallint, ano smallint, path text, paginas smallint, created_at timestamp with time zone, tipo text)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT c.id, c.mes, c.ano, c.path, c.paginas, c.created_at, c.tipo
  FROM public.contracheques c
  WHERE c.funcionario_id = p_funcionario_id
  ORDER BY c.ano DESC, c.mes DESC, c.tipo;
$function$;
GRANT EXECUTE ON FUNCTION public.get_meus_contracheques(uuid) TO anon, authenticated, service_role;