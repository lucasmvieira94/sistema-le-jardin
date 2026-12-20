-- Módulo: Intercorrências de Saúde e Transferência Hospitalar
CREATE SEQUENCE IF NOT EXISTS public.health_incident_protocol_seq;

CREATE TABLE public.health_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid,
  protocol_code varchar(20) NOT NULL UNIQUE,
  resident_id uuid NOT NULL REFERENCES public.residentes(id),
  resident_name text NOT NULL,
  opened_by_funcionario_id uuid REFERENCES public.funcionarios(id),
  opened_by_user_id uuid,
  opened_by_name text NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','PENDING_SIGNATURES','CLOSED','TRANSFERRED')),
  severity varchar(12) NOT NULL CHECK (severity IN ('LOW','MODERATE','HIGH','EMERGENCY')),
  incident_type varchar(40) NOT NULL CHECK (incident_type IN ('Queda','Alteração de PA/HGT','Febre','Desconforto Respiratório','Rebaixamento de Consciência','Ferimento/Sangramento','Engasgo','Outro')),
  location varchar(40) NOT NULL CHECK (location IN ('Quarto','Banheiro','Sala de Convivência','Refeitório','Área Externa')),
  occurred_at timestamptz NOT NULL,
  detected_at timestamptz NOT NULL,
  factual_description text NOT NULL,
  immediate_actions text NOT NULL,
  family_contacted_name varchar(160),
  family_contact_time timestamptz,
  family_contact_status varchar(12) CHECK (family_contact_status IS NULL OR family_contact_status IN ('ANSWERED','RETURNED','NO_ANSWER')),
  medical_service_called varchar(160),
  medical_call_protocol varchar(80),
  document_hash_sha256 varchar(64) UNIQUE,
  qr_validation_url text,
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.health_incidents TO authenticated;
GRANT ALL ON public.health_incidents TO service_role;
ALTER TABLE public.health_incidents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Gestores consultam intercorrências de saúde" ON public.health_incidents FOR SELECT TO authenticated
  USING (public.eh_gestor(auth.uid()) AND (public.get_current_tenant_id() IS NULL OR tenant_id IS NULL OR tenant_id = public.get_current_tenant_id()));
CREATE INDEX health_incidents_tenant_status_idx ON public.health_incidents (tenant_id, status, occurred_at DESC);

CREATE TABLE public.incident_vital_signs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES public.health_incidents(id),
  recorded_by_funcionario_id uuid REFERENCES public.funcionarios(id),
  recorded_by_user_id uuid,
  recorded_by_name text NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  blood_pressure varchar(10),
  heart_rate int,
  respiratory_rate int,
  spo2 int,
  temperature decimal(4,1),
  hgt int,
  notes text
);
GRANT SELECT ON public.incident_vital_signs TO authenticated;
GRANT ALL ON public.incident_vital_signs TO service_role;
ALTER TABLE public.incident_vital_signs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Gestores consultam sinais vitais" ON public.incident_vital_signs FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.health_incidents i WHERE i.id = incident_id));
CREATE INDEX incident_vital_signs_incident_idx ON public.incident_vital_signs (incident_id, recorded_at);

CREATE TABLE public.incident_hospital_transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL UNIQUE REFERENCES public.health_incidents(id),
  destination_hospital varchar(160) NOT NULL,
  transport_type varchar(30) NOT NULL CHECK (transport_type IN ('SAMU','Ambulância Particular','Veículo da Família')),
  departure_time timestamptz NOT NULL,
  companion_type varchar(12) NOT NULL CHECK (companion_type IN ('FAMILY','CAREGIVER')),
  companion_name varchar(160),
  sent_id_documents boolean NOT NULL DEFAULT false,
  sent_health_card_or_sus boolean NOT NULL DEFAULT false,
  sent_medication_list boolean NOT NULL DEFAULT false,
  sent_allergies_report boolean NOT NULL DEFAULT false,
  sent_incident_copy boolean NOT NULL DEFAULT false
);
GRANT SELECT ON public.incident_hospital_transfers TO authenticated;
GRANT ALL ON public.incident_hospital_transfers TO service_role;
ALTER TABLE public.incident_hospital_transfers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Gestores consultam transferências" ON public.incident_hospital_transfers FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.health_incidents i WHERE i.id = incident_id));

CREATE TABLE public.incident_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES public.health_incidents(id),
  funcionario_id uuid REFERENCES public.funcionarios(id),
  user_id uuid,
  signer_name text NOT NULL,
  role_at_event varchar(30) NOT NULL CHECK (role_at_event IN ('CUIDADORA_TESTEMUNHA','TECNICA_ENFERMAGEM_RESP','RESPONSAVEL_TECNICA')),
  signed_at timestamptz NOT NULL DEFAULT now(),
  signature_hash varchar(64) NOT NULL,
  device_info text,
  CONSTRAINT incident_signatures_signatario CHECK (funcionario_id IS NOT NULL OR user_id IS NOT NULL),
  CONSTRAINT incident_signatures_funcionario_unico UNIQUE (incident_id, funcionario_id),
  CONSTRAINT incident_signatures_usuario_unico UNIQUE (incident_id, user_id)
);
GRANT SELECT ON public.incident_signatures TO authenticated;
GRANT ALL ON public.incident_signatures TO service_role;
ALTER TABLE public.incident_signatures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Gestores consultam assinaturas de intercorrências" ON public.incident_signatures FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.health_incidents i WHERE i.id = incident_id));

-- Imutabilidade: registro encerrado nunca muda; intercorrência nunca é apagada.
CREATE OR REPLACE FUNCTION public.health_incidents_imutavel() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Intercorrências não podem ser excluídas' USING ERRCODE = 'P0001';
  END IF;
  IF OLD.status IN ('CLOSED','TRANSFERRED') THEN
    RAISE EXCEPTION 'Intercorrência encerrada não pode ser alterada' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER health_incidents_imutavel BEFORE UPDATE OR DELETE ON public.health_incidents
  FOR EACH ROW EXECUTE FUNCTION public.health_incidents_imutavel();

CREATE OR REPLACE FUNCTION public.health_incident_filho_imutavel() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_id uuid; v_status text;
BEGIN
  IF TG_OP = 'INSERT' THEN v_id := NEW.incident_id; ELSE v_id := OLD.incident_id; END IF;
  SELECT i.status INTO v_status FROM public.health_incidents i WHERE i.id = v_id;
  IF v_status IN ('CLOSED','TRANSFERRED') THEN
    RAISE EXCEPTION 'Intercorrência encerrada não pode ser alterada' USING ERRCODE = 'P0001';
  END IF;
  IF TG_TABLE_NAME = 'incident_signatures' AND TG_OP = 'UPDATE' THEN
    RAISE EXCEPTION 'Assinaturas não podem ser alteradas' USING ERRCODE = 'P0001';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER incident_vital_signs_imutavel BEFORE INSERT OR UPDATE OR DELETE ON public.incident_vital_signs
  FOR EACH ROW EXECUTE FUNCTION public.health_incident_filho_imutavel();
CREATE TRIGGER incident_hospital_transfers_imutavel BEFORE INSERT OR UPDATE OR DELETE ON public.incident_hospital_transfers
  FOR EACH ROW EXECUTE FUNCTION public.health_incident_filho_imutavel();
CREATE TRIGGER incident_signatures_imutavel BEFORE INSERT OR UPDATE OR DELETE ON public.incident_signatures
  FOR EACH ROW EXECUTE FUNCTION public.health_incident_filho_imutavel();

-- Quem está agindo: gestor autenticado (assina como responsável técnica) ou colaborador com passe do PIN.
CREATE OR REPLACE FUNCTION public.incidente_contexto(OUT func_id uuid, OUT gestor_id uuid, OUT inst_id uuid, OUT nome_pessoa text, OUT papel_assinatura text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_func uuid;
BEGIN
  IF v_uid IS NOT NULL AND public.eh_gestor(v_uid) THEN
    gestor_id := v_uid;
    inst_id := public.get_current_tenant_id();
    papel_assinatura := 'RESPONSAVEL_TECNICA';
    SELECT COALESCE(NULLIF(btrim(u.raw_user_meta_data ->> 'nome'), ''), split_part(u.email, '@', 1))
      INTO nome_pessoa FROM auth.users u WHERE u.id = v_uid;
    nome_pessoa := COALESCE(nome_pessoa, 'Gestão');
    RETURN;
  END IF;
  v_func := public.portal_funcionario_atual();
  IF v_func IS NULL OR NOT ('intercorrencias' = ANY(COALESCE(public.modulos_funcionario(v_func), '{}'))) THEN
    RAISE EXCEPTION 'Acesso às intercorrências não autorizado' USING ERRCODE = '42501';
  END IF;
  SELECT f.id, f.tenant_id, f.nome_completo,
         CASE WHEN c.nome ILIKE '%enferm%' THEN 'TECNICA_ENFERMAGEM_RESP' ELSE 'CUIDADORA_TESTEMUNHA' END
    INTO func_id, inst_id, nome_pessoa, papel_assinatura
    FROM public.funcionarios f LEFT JOIN public.cargos c ON c.id = f.cargo_id
   WHERE f.id = v_func AND f.ativo IS NOT FALSE;
  IF func_id IS NULL THEN
    RAISE EXCEPTION 'Acesso às intercorrências não autorizado' USING ERRCODE = '42501';
  END IF;
END $$;

-- Trava a intercorrência da instituição e confere a situação exigida.
CREATE OR REPLACE FUNCTION public.incidente_travar(p_id uuid, p_inst uuid, p_status text[])
RETURNS public.health_incidents LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.health_incidents;
BEGIN
  SELECT * INTO r FROM public.health_incidents i
   WHERE i.id = p_id AND (p_inst IS NULL OR i.tenant_id IS NULL OR i.tenant_id = p_inst) FOR UPDATE;
  IF r.id IS NULL THEN RAISE EXCEPTION 'Intercorrência não encontrada' USING ERRCODE = 'P0002'; END IF;
  IF p_status IS NOT NULL AND NOT (r.status = ANY(p_status)) THEN
    IF r.status IN ('CLOSED','TRANSFERRED') THEN
      RAISE EXCEPTION 'Intercorrência encerrada não pode ser alterada' USING ERRCODE = 'P0001';
    END IF;
    RAISE EXCEPTION 'Esta ação não é permitida na situação atual da intercorrência' USING ERRCODE = 'P0001';
  END IF;
  RETURN r;
END $$;

CREATE OR REPLACE FUNCTION public.incidente_ts(p timestamptz) RETURNS text LANGUAGE sql STABLE AS $$
  SELECT to_char(p AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')
$$;

-- Código de integridade: SHA-256 do conteúdo canônico (independe do fuso da sessão).
CREATE OR REPLACE FUNCTION public.incidente_hash_canonico(p_id uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT upper(encode(sha256(convert_to(jsonb_build_object(
    'protocolo', i.protocol_code,
    'residente_id', i.resident_id,
    'residente', i.resident_name,
    'tipo', i.incident_type, 'gravidade', i.severity, 'local', i.location,
    'ocorrido_em', public.incidente_ts(i.occurred_at),
    'detectado_em', public.incidente_ts(i.detected_at),
    'descricao', i.factual_description,
    'condutas', i.immediate_actions,
    'comunicacao', jsonb_build_object(
      'familiar', i.family_contacted_name, 'familiar_hora', public.incidente_ts(i.family_contact_time),
      'familiar_status', i.family_contact_status,
      'servico_medico', i.medical_service_called, 'protocolo_medico', i.medical_call_protocol),
    'sinais_vitais', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'em', public.incidente_ts(v.recorded_at), 'por', v.recorded_by_name, 'pa', v.blood_pressure,
        'fc', v.heart_rate, 'fr', v.respiratory_rate, 'spo2', v.spo2, 'temp', v.temperature::text,
        'hgt', v.hgt, 'obs', v.notes) ORDER BY v.recorded_at, v.id)
      FROM public.incident_vital_signs v WHERE v.incident_id = i.id), '[]'::jsonb),
    'transferencia', (SELECT jsonb_build_object(
        'hospital', t.destination_hospital, 'transporte', t.transport_type,
        'saida', public.incidente_ts(t.departure_time), 'acompanhante_tipo', t.companion_type,
        'acompanhante', t.companion_name, 'documentos', t.sent_id_documents,
        'cartao', t.sent_health_card_or_sus, 'medicacoes', t.sent_medication_list,
        'alergias', t.sent_allergies_report, 'copia', t.sent_incident_copy)
      FROM public.incident_hospital_transfers t WHERE t.incident_id = i.id),
    'assinaturas', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'nome', s.signer_name, 'papel', s.role_at_event,
        'assinado_em', public.incidente_ts(s.signed_at), 'hash', s.signature_hash) ORDER BY s.signed_at, s.id)
      FROM public.incident_signatures s WHERE s.incident_id = i.id), '[]'::jsonb)
  )::text, 'UTF8')), 'hex'))
  FROM public.health_incidents i WHERE i.id = p_id
$$;

-- Conteúdo completo de uma intercorrência (uso interno; a autorização fica em quem chama).
CREATE OR REPLACE FUNCTION public.incidente_documento(p_id uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT to_jsonb(i) || jsonb_build_object(
    'residente', (SELECT jsonb_build_object('quarto', r.quarto, 'data_nascimento', r.data_nascimento, 'condicoes_medicas', r.condicoes_medicas)
                    FROM public.residentes r WHERE r.id = i.resident_id),
    'sinais_vitais', COALESCE((SELECT jsonb_agg(to_jsonb(v) ORDER BY v.recorded_at, v.id)
                    FROM public.incident_vital_signs v WHERE v.incident_id = i.id), '[]'::jsonb),
    'transferencia', (SELECT to_jsonb(t) FROM public.incident_hospital_transfers t WHERE t.incident_id = i.id),
    'assinaturas', COALESCE((SELECT jsonb_agg(jsonb_build_object(
                      'id', s.id, 'signer_name', s.signer_name, 'role_at_event', s.role_at_event,
                      'signed_at', s.signed_at, 'signature_hash', s.signature_hash) ORDER BY s.signed_at, s.id)
                    FROM public.incident_signatures s WHERE s.incident_id = i.id), '[]'::jsonb))
  FROM public.health_incidents i WHERE i.id = p_id
$$;

CREATE OR REPLACE FUNCTION public.incidente_pode_encerrar(p_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.incident_signatures s WHERE s.incident_id = p_id AND s.role_at_event = 'CUIDADORA_TESTEMUNHA')
     AND EXISTS (SELECT 1 FROM public.incident_signatures s WHERE s.incident_id = p_id AND s.role_at_event IN ('TECNICA_ENFERMAGEM_RESP','RESPONSAVEL_TECNICA'))
$$;

REVOKE ALL ON FUNCTION public.incidente_contexto() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.incidente_travar(uuid, uuid, text[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.incidente_hash_canonico(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.incidente_documento(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.incidente_pode_encerrar(uuid) FROM PUBLIC, anon, authenticated;

-- ===== Operações do módulo =====
CREATE OR REPLACE FUNCTION public.incidente_residentes()
RETURNS TABLE(id uuid, nome_completo text, quarto text, data_nascimento date, condicoes_medicas text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE c record;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  RETURN QUERY SELECT r.id, r.nome_completo::text, r.quarto::text, r.data_nascimento, r.condicoes_medicas::text
    FROM public.residentes r
   WHERE r.ativo AND (c.inst_id IS NULL OR r.tenant_id IS NULL OR r.tenant_id = c.inst_id)
   ORDER BY r.nome_completo;
END $$;

CREATE OR REPLACE FUNCTION public.incidente_listar() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE c record;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  RETURN COALESCE((SELECT jsonb_agg(x.j ORDER BY x.occurred_at DESC) FROM (
    SELECT i.occurred_at, jsonb_build_object(
      'id', i.id, 'protocol_code', i.protocol_code, 'status', i.status, 'severity', i.severity,
      'incident_type', i.incident_type, 'location', i.location, 'occurred_at', i.occurred_at,
      'resident_name', i.resident_name,
      'quarto', (SELECT r.quarto FROM public.residentes r WHERE r.id = i.resident_id),
      'transferencia', EXISTS (SELECT 1 FROM public.incident_hospital_transfers t WHERE t.incident_id = i.id),
      'papeis_assinados', COALESCE((SELECT jsonb_agg(s.role_at_event) FROM public.incident_signatures s WHERE s.incident_id = i.id), '[]'::jsonb)
    ) AS j
    FROM public.health_incidents i
    WHERE (c.inst_id IS NULL OR i.tenant_id IS NULL OR i.tenant_id = c.inst_id)
    ORDER BY i.occurred_at DESC LIMIT 500) x), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.incidente_detalhe(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE c record; v jsonb;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  IF NOT EXISTS (SELECT 1 FROM public.health_incidents i WHERE i.id = p_id AND (c.inst_id IS NULL OR i.tenant_id IS NULL OR i.tenant_id = c.inst_id)) THEN
    RAISE EXCEPTION 'Intercorrência não encontrada' USING ERRCODE = 'P0002';
  END IF;
  v := public.incidente_documento(p_id);
  RETURN v || jsonb_build_object(
    'pode_encerrar', public.incidente_pode_encerrar(p_id),
    'contexto', jsonb_build_object(
      'nome', c.nome_pessoa, 'papel', c.papel_assinatura,
      'ja_assinou', EXISTS (SELECT 1 FROM public.incident_signatures s WHERE s.incident_id = p_id
                      AND ((c.func_id IS NOT NULL AND s.funcionario_id = c.func_id) OR (c.gestor_id IS NOT NULL AND s.user_id = c.gestor_id)))));
END $$;

CREATE OR REPLACE FUNCTION public.incidente_abrir(
  p_resident_id uuid, p_severity text, p_incident_type text, p_location text,
  p_occurred_at timestamptz, p_detected_at timestamptz, p_description text, p_actions text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record; v_nome text; v_id uuid; v_prot text;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  SELECT r.nome_completo INTO v_nome FROM public.residentes r
   WHERE r.id = p_resident_id AND r.ativo AND (c.inst_id IS NULL OR r.tenant_id IS NULL OR r.tenant_id = c.inst_id);
  IF v_nome IS NULL THEN RAISE EXCEPTION 'Residente não encontrado' USING ERRCODE = 'P0001'; END IF;
  IF COALESCE(btrim(p_description), '') = '' OR COALESCE(btrim(p_actions), '') = '' THEN
    RAISE EXCEPTION 'Informe o relato dos fatos e as condutas imediatas' USING ERRCODE = 'P0001';
  END IF;
  IF length(p_description) > 4000 OR length(p_actions) > 4000 THEN
    RAISE EXCEPTION 'Texto acima do limite de 4000 caracteres' USING ERRCODE = 'P0001';
  END IF;
  IF p_occurred_at IS NULL OR p_detected_at IS NULL OR p_occurred_at > now() + interval '5 minutes' OR p_detected_at > now() + interval '5 minutes' THEN
    RAISE EXCEPTION 'Data e hora não podem estar no futuro' USING ERRCODE = 'P0001';
  END IF;
  IF p_detected_at < p_occurred_at THEN
    RAISE EXCEPTION 'A detecção não pode ser anterior à ocorrência' USING ERRCODE = 'P0001';
  END IF;
  v_prot := 'INC-' || to_char(now() AT TIME ZONE 'America/Sao_Paulo', 'YYYY') || '-' || lpad(nextval('public.health_incident_protocol_seq')::text, 4, '0');
  INSERT INTO public.health_incidents (tenant_id, protocol_code, resident_id, resident_name, opened_by_funcionario_id, opened_by_user_id, opened_by_name,
      severity, incident_type, location, occurred_at, detected_at, factual_description, immediate_actions)
  VALUES (c.inst_id, v_prot, p_resident_id, v_nome, c.func_id, c.gestor_id, c.nome_pessoa,
      p_severity, p_incident_type, p_location, p_occurred_at, p_detected_at, btrim(p_description), btrim(p_actions))
  RETURNING id INTO v_id;
  RETURN jsonb_build_object('id', v_id, 'protocol_code', v_prot);
END $$;

CREATE OR REPLACE FUNCTION public.incidente_registrar_sinais(
  p_id uuid, p_blood_pressure text, p_heart_rate int, p_respiratory_rate int, p_spo2 int, p_temperature numeric, p_hgt int, p_notes text
) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record; v_id uuid; v_pa text := NULLIF(btrim(COALESCE(p_blood_pressure, '')), '');
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  PERFORM public.incidente_travar(p_id, c.inst_id, ARRAY['OPEN']);
  IF v_pa IS NULL AND p_heart_rate IS NULL AND p_respiratory_rate IS NULL AND p_spo2 IS NULL AND p_temperature IS NULL AND p_hgt IS NULL THEN
    RAISE EXCEPTION 'Informe ao menos um sinal vital' USING ERRCODE = 'P0001';
  END IF;
  IF v_pa IS NOT NULL AND v_pa !~ '^[0-9]{2,3}x[0-9]{2,3}$' THEN RAISE EXCEPTION 'Pressão arterial deve estar no formato 120x80' USING ERRCODE = 'P0001'; END IF;
  IF p_heart_rate NOT BETWEEN 20 AND 250 THEN RAISE EXCEPTION 'Frequência cardíaca fora do intervalo aceito (20 a 250)' USING ERRCODE = 'P0001'; END IF;
  IF p_respiratory_rate NOT BETWEEN 4 AND 80 THEN RAISE EXCEPTION 'Frequência respiratória fora do intervalo aceito (4 a 80)' USING ERRCODE = 'P0001'; END IF;
  IF p_spo2 NOT BETWEEN 30 AND 100 THEN RAISE EXCEPTION 'Saturação fora do intervalo aceito (30 a 100)' USING ERRCODE = 'P0001'; END IF;
  IF p_temperature NOT BETWEEN 30 AND 45 THEN RAISE EXCEPTION 'Temperatura fora do intervalo aceito (30 a 45)' USING ERRCODE = 'P0001'; END IF;
  IF p_hgt NOT BETWEEN 10 AND 900 THEN RAISE EXCEPTION 'Glicemia fora do intervalo aceito (10 a 900)' USING ERRCODE = 'P0001'; END IF;
  INSERT INTO public.incident_vital_signs (incident_id, recorded_by_funcionario_id, recorded_by_user_id, recorded_by_name,
      blood_pressure, heart_rate, respiratory_rate, spo2, temperature, hgt, notes)
  VALUES (p_id, c.func_id, c.gestor_id, c.nome_pessoa, v_pa, p_heart_rate, p_respiratory_rate, p_spo2, p_temperature, p_hgt, NULLIF(btrim(COALESCE(p_notes, '')), ''))
  RETURNING id INTO v_id;
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.incidente_salvar_comunicacao(
  p_id uuid, p_family_name text, p_family_time timestamptz, p_family_status text, p_medical_service text, p_medical_protocol text
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  PERFORM public.incidente_travar(p_id, c.inst_id, ARRAY['OPEN']);
  UPDATE public.health_incidents i SET
    family_contacted_name = NULLIF(btrim(COALESCE(p_family_name, '')), ''),
    family_contact_time = p_family_time,
    family_contact_status = NULLIF(p_family_status, ''),
    medical_service_called = NULLIF(btrim(COALESCE(p_medical_service, '')), ''),
    medical_call_protocol = NULLIF(btrim(COALESCE(p_medical_protocol, '')), '')
  WHERE i.id = p_id;
END $$;

CREATE OR REPLACE FUNCTION public.incidente_salvar_transferencia(
  p_id uuid, p_destination text, p_transport text, p_departure timestamptz, p_companion_type text, p_companion_name text,
  p_documents boolean, p_card boolean, p_medications boolean, p_allergies boolean, p_copy boolean
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  PERFORM public.incidente_travar(p_id, c.inst_id, ARRAY['OPEN']);
  IF COALESCE(btrim(p_destination), '') = '' OR p_departure IS NULL THEN
    RAISE EXCEPTION 'Informe o hospital de destino e o horário de saída' USING ERRCODE = 'P0001';
  END IF;
  INSERT INTO public.incident_hospital_transfers AS t (incident_id, destination_hospital, transport_type, departure_time, companion_type, companion_name,
      sent_id_documents, sent_health_card_or_sus, sent_medication_list, sent_allergies_report, sent_incident_copy)
  VALUES (p_id, btrim(p_destination), p_transport, p_departure, p_companion_type, NULLIF(btrim(COALESCE(p_companion_name, '')), ''),
      COALESCE(p_documents, false), COALESCE(p_card, false), COALESCE(p_medications, false), COALESCE(p_allergies, false), COALESCE(p_copy, false))
  ON CONFLICT (incident_id) DO UPDATE SET
    destination_hospital = EXCLUDED.destination_hospital, transport_type = EXCLUDED.transport_type,
    departure_time = EXCLUDED.departure_time, companion_type = EXCLUDED.companion_type, companion_name = EXCLUDED.companion_name,
    sent_id_documents = EXCLUDED.sent_id_documents, sent_health_card_or_sus = EXCLUDED.sent_health_card_or_sus,
    sent_medication_list = EXCLUDED.sent_medication_list, sent_allergies_report = EXCLUDED.sent_allergies_report,
    sent_incident_copy = EXCLUDED.sent_incident_copy;
END $$;

CREATE OR REPLACE FUNCTION public.incidente_remover_transferencia(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  PERFORM public.incidente_travar(p_id, c.inst_id, ARRAY['OPEN']);
  DELETE FROM public.incident_hospital_transfers t WHERE t.incident_id = p_id;
END $$;

CREATE OR REPLACE FUNCTION public.incidente_enviar_assinaturas(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  PERFORM public.incidente_travar(p_id, c.inst_id, ARRAY['OPEN']);
  UPDATE public.health_incidents i SET status = 'PENDING_SIGNATURES' WHERE i.id = p_id;
END $$;

-- Volta para edição. Como o conteúdo vai mudar, as assinaturas já colhidas são descartadas;
-- por isso, havendo assinaturas, só enfermagem ou responsável técnica pode reabrir.
CREATE OR REPLACE FUNCTION public.incidente_reabrir(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  PERFORM public.incidente_travar(p_id, c.inst_id, ARRAY['PENDING_SIGNATURES']);
  IF c.papel_assinatura = 'CUIDADORA_TESTEMUNHA' AND EXISTS (SELECT 1 FROM public.incident_signatures s WHERE s.incident_id = p_id) THEN
    RAISE EXCEPTION 'Já há assinaturas: só a enfermagem ou a responsável técnica pode reabrir' USING ERRCODE = '42501';
  END IF;
  DELETE FROM public.incident_signatures s WHERE s.incident_id = p_id;
  UPDATE public.health_incidents i SET status = 'OPEN' WHERE i.id = p_id;
END $$;

CREATE OR REPLACE FUNCTION public.incidente_assinar(p_id uuid, p_device text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record; v_em timestamptz := clock_timestamp(); v_hash text;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  PERFORM public.incidente_travar(p_id, c.inst_id, ARRAY['PENDING_SIGNATURES']);
  IF EXISTS (SELECT 1 FROM public.incident_signatures s WHERE s.incident_id = p_id
              AND ((c.func_id IS NOT NULL AND s.funcionario_id = c.func_id) OR (c.gestor_id IS NOT NULL AND s.user_id = c.gestor_id))) THEN
    RAISE EXCEPTION 'Você já assinou esta intercorrência' USING ERRCODE = 'P0001';
  END IF;
  v_hash := upper(encode(sha256(convert_to(p_id::text || COALESCE(c.func_id, c.gestor_id)::text || public.incidente_ts(v_em), 'UTF8')), 'hex'));
  INSERT INTO public.incident_signatures (incident_id, funcionario_id, user_id, signer_name, role_at_event, signed_at, signature_hash, device_info)
  VALUES (p_id, c.func_id, c.gestor_id, c.nome_pessoa, c.papel_assinatura, v_em, v_hash, left(p_device, 300));
  RETURN jsonb_build_object('papel', c.papel_assinatura, 'assinado_em', v_em, 'hash', v_hash);
END $$;

CREATE OR REPLACE FUNCTION public.incidente_encerrar(p_id uuid, p_base_url text DEFAULT 'https://senexcare.app') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record; v_hash text; v_status text; v_base text;
BEGIN
  SELECT * INTO c FROM public.incidente_contexto();
  PERFORM public.incidente_travar(p_id, c.inst_id, ARRAY['PENDING_SIGNATURES']);
  IF NOT public.incidente_pode_encerrar(p_id) THEN
    RAISE EXCEPTION 'Faltam assinaturas: é preciso uma cuidadora e a técnica de enfermagem ou a responsável técnica' USING ERRCODE = 'P0001';
  END IF;
  v_base := CASE WHEN p_base_url ~ '^https://[a-z0-9.-]+$' THEN p_base_url ELSE 'https://senexcare.app' END;
  v_hash := public.incidente_hash_canonico(p_id);
  v_status := CASE WHEN EXISTS (SELECT 1 FROM public.incident_hospital_transfers t WHERE t.incident_id = p_id) THEN 'TRANSFERRED' ELSE 'CLOSED' END;
  UPDATE public.health_incidents i SET status = v_status, document_hash_sha256 = v_hash,
         qr_validation_url = v_base || '/validar/' || v_hash, closed_at = now()
   WHERE i.id = p_id;
  RETURN jsonb_build_object('status', v_status, 'hash', v_hash, 'url', v_base || '/validar/' || v_hash);
END $$;

-- Consulta pública de autenticidade: só o mínimo, e recalcula o código para atestar integridade.
CREATE OR REPLACE FUNCTION public.incidente_validar(p_hash text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE i public.health_incidents; v_hash text := upper(btrim(COALESCE(p_hash, '')));
BEGIN
  IF v_hash !~ '^[0-9A-F]{64}$' THEN RETURN jsonb_build_object('valido', false); END IF;
  SELECT * INTO i FROM public.health_incidents h WHERE h.document_hash_sha256 = v_hash;
  IF i.id IS NULL THEN RETURN jsonb_build_object('valido', false); END IF;
  RETURN jsonb_build_object(
    'valido', true,
    'integro', public.incidente_hash_canonico(i.id) = v_hash,
    'protocolo', i.protocol_code,
    'status', i.status,
    'encerrado_em', i.closed_at,
    'residente_iniciais', (SELECT string_agg(upper(left(p, 1)) || '.', ' ') FROM regexp_split_to_table(btrim(i.resident_name), '\s+') p WHERE p <> ''),
    'assinaturas', COALESCE((SELECT jsonb_agg(jsonb_build_object('nome', s.signer_name, 'papel', s.role_at_event, 'assinado_em', s.signed_at) ORDER BY s.signed_at, s.id)
                    FROM public.incident_signatures s WHERE s.incident_id = i.id), '[]'::jsonb),
    'hash', v_hash);
END $$;

GRANT EXECUTE ON FUNCTION public.incidente_residentes() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_listar() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_detalhe(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_abrir(uuid, text, text, text, timestamptz, timestamptz, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_registrar_sinais(uuid, text, int, int, int, numeric, int, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_salvar_comunicacao(uuid, text, timestamptz, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_salvar_transferencia(uuid, text, text, timestamptz, text, text, boolean, boolean, boolean, boolean, boolean) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_remover_transferencia(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_enviar_assinaturas(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_reabrir(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_assinar(uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_encerrar(uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.incidente_validar(text) TO anon, authenticated;