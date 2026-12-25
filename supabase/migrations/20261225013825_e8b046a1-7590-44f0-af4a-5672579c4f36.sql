ALTER TABLE public.health_incidents ADD COLUMN resident_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb;
CREATE OR REPLACE FUNCTION public.incidente_capturar_residente() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 SELECT jsonb_build_object('quarto',r.quarto,'data_nascimento',r.data_nascimento,'condicoes_medicas',r.condicoes_medicas)
 INTO NEW.resident_snapshot FROM public.residentes r WHERE r.id=NEW.resident_id;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.incidente_capturar_residente() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER incidente_capturar_residente BEFORE INSERT ON public.health_incidents FOR EACH ROW EXECUTE FUNCTION public.incidente_capturar_residente();

CREATE OR REPLACE FUNCTION public.health_incidents_imutavel() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Intercorrências não podem ser excluídas'; END IF;
 IF OLD.status IN ('CLOSED','TRANSFERRED') THEN RAISE EXCEPTION 'Intercorrência encerrada não pode ser alterada'; END IF;
 IF OLD.status='PENDING_SIGNATURES' AND (to_jsonb(NEW)-ARRAY['status','document_hash_sha256','qr_validation_url','closed_at']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','document_hash_sha256','qr_validation_url','closed_at']) THEN
 RAISE EXCEPTION 'Registro travado para assinaturas'; END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.health_incident_filho_imutavel() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE v_id uuid; v_status text;
BEGIN
 IF TG_OP='INSERT' THEN v_id:=NEW.incident_id; ELSE v_id:=OLD.incident_id; END IF;
 SELECT status INTO v_status FROM public.health_incidents WHERE id=v_id FOR UPDATE;
 IF v_status IN ('CLOSED','TRANSFERRED') THEN RAISE EXCEPTION 'Intercorrência encerrada não pode ser alterada'; END IF;
 IF TG_TABLE_NAME='incident_signatures' THEN
  IF TG_OP='UPDATE' OR (TG_OP='DELETE' AND v_status<>'OPEN') THEN RAISE EXCEPTION 'Assinaturas não podem ser alteradas'; END IF;
  IF TG_OP='INSERT' AND v_status<>'PENDING_SIGNATURES' THEN RAISE EXCEPTION 'Registro não está em coleta de assinaturas'; END IF;
 ELSIF v_status<>'OPEN' THEN RAISE EXCEPTION 'Registro travado para assinaturas'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.incidente_documento(p_id uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT to_jsonb(i)||jsonb_build_object('residente',i.resident_snapshot,
 'sinais_vitais',COALESCE((SELECT jsonb_agg(to_jsonb(v) ORDER BY v.recorded_at,v.id) FROM public.incident_vital_signs v WHERE v.incident_id=i.id),'[]'::jsonb),
 'transferencia',(SELECT to_jsonb(t) FROM public.incident_hospital_transfers t WHERE t.incident_id=i.id),
 'assinaturas',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',s.id,'signer_name',s.signer_name,'role_at_event',s.role_at_event,'signed_at',s.signed_at,'signature_hash',s.signature_hash) ORDER BY s.signed_at,s.id) FROM public.incident_signatures s WHERE s.incident_id=i.id),'[]'::jsonb)) FROM public.health_incidents i WHERE i.id=p_id
$$;
-- Includes the frozen clinical snapshot without changing the canonical ordering implementation.
ALTER FUNCTION public.incidente_hash_canonico(uuid) RENAME TO incidente_hash_conteudo;
REVOKE ALL ON FUNCTION public.incidente_hash_conteudo(uuid) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.incidente_hash_canonico(p_id uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT upper(encode(sha256(convert_to(public.incidente_hash_conteudo(p_id)||i.resident_snapshot::text,'UTF8')),'hex')) FROM public.health_incidents i WHERE i.id=p_id
$$;
REVOKE ALL ON FUNCTION public.incidente_hash_canonico(uuid) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.incidente_contexto(OUT func_id uuid, OUT gestor_id uuid, OUT inst_id uuid, OUT nome_pessoa text, OUT papel_assinatura text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_uid uuid:=auth.uid(); v_func uuid;
BEGIN
 IF v_uid IS NOT NULL AND public.eh_gestor(v_uid) THEN
  gestor_id:=v_uid; inst_id:=public.get_current_tenant_id(); papel_assinatura:=NULL;
  SELECT COALESCE(NULLIF(btrim(u.raw_user_meta_data->>'nome'),''),split_part(u.email,'@',1)) INTO nome_pessoa FROM auth.users u WHERE u.id=v_uid;
  nome_pessoa:=COALESCE(nome_pessoa,'Gestão'); RETURN;
 END IF;
 v_func:=public.portal_funcionario_atual();
 IF v_func IS NULL OR NOT('intercorrencias'=ANY(COALESCE(public.modulos_funcionario(v_func),'{}'))) THEN RAISE EXCEPTION 'Acesso às intercorrências não autorizado' USING ERRCODE='42501'; END IF;
 SELECT f.id,f.tenant_id,f.nome_completo,
 CASE WHEN c.nome ILIKE '%respons%t_cnic%' OR upper(btrim(c.nome))='RT' THEN 'RESPONSAVEL_TECNICA'
 WHEN c.nome ILIKE '%enferm%' THEN 'TECNICA_ENFERMAGEM_RESP'
 WHEN c.nome ILIKE '%cuidad%' THEN 'CUIDADORA_TESTEMUNHA' ELSE NULL END
 INTO func_id,inst_id,nome_pessoa,papel_assinatura FROM public.funcionarios f LEFT JOIN public.cargos c ON c.id=f.cargo_id WHERE f.id=v_func AND f.ativo IS NOT FALSE;
 IF func_id IS NULL THEN RAISE EXCEPTION 'Acesso às intercorrências não autorizado' USING ERRCODE='42501'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.incidente_contexto() FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.incidente_reabrir(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c record;
BEGIN
 SELECT * INTO c FROM public.incidente_contexto();
 PERFORM public.incidente_travar(p_id,c.inst_id,ARRAY['PENDING_SIGNATURES']);
 IF c.gestor_id IS NULL AND c.papel_assinatura IS DISTINCT FROM 'TECNICA_ENFERMAGEM_RESP' AND c.papel_assinatura IS DISTINCT FROM 'RESPONSAVEL_TECNICA' AND EXISTS(SELECT 1 FROM public.incident_signatures WHERE incident_id=p_id) THEN
 RAISE EXCEPTION 'Já há assinaturas: só a enfermagem, responsável técnica ou gestão pode reabrir' USING ERRCODE='42501'; END IF;
 UPDATE public.health_incidents SET status='OPEN' WHERE id=p_id;
 DELETE FROM public.incident_signatures WHERE incident_id=p_id;
END $$;

CREATE OR REPLACE FUNCTION public.incidente_encerrar(p_id uuid,p_base_url text DEFAULT 'https://senexcare.app') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c record; v_hash text; v_status text;
BEGIN
 SELECT * INTO c FROM public.incidente_contexto();
 PERFORM public.incidente_travar(p_id,c.inst_id,ARRAY['PENDING_SIGNATURES']);
 IF NOT public.incidente_pode_encerrar(p_id) THEN RAISE EXCEPTION 'Faltam assinaturas: é preciso uma cuidadora e a técnica de enfermagem ou a responsável técnica'; END IF;
 v_hash:=public.incidente_hash_canonico(p_id);
 v_status:=CASE WHEN EXISTS(SELECT 1 FROM public.incident_hospital_transfers WHERE incident_id=p_id) THEN 'TRANSFERRED' ELSE 'CLOSED' END;
 UPDATE public.health_incidents SET status=v_status,document_hash_sha256=v_hash,qr_validation_url='https://senexcare.app/validar/'||v_hash,closed_at=now() WHERE id=p_id;
 RETURN jsonb_build_object('status',v_status,'hash',v_hash,'url','https://senexcare.app/validar/'||v_hash);
END $$;
CREATE INDEX health_incidents_resident_idx ON public.health_incidents(resident_id);
CREATE INDEX health_incidents_opened_func_idx ON public.health_incidents(opened_by_funcionario_id);
CREATE INDEX incident_vital_signs_recorded_func_idx ON public.incident_vital_signs(recorded_by_funcionario_id);
CREATE INDEX incident_signatures_func_idx ON public.incident_signatures(funcionario_id);

-- The legacy module becomes an archival record, including all old update paths.
CREATE FUNCTION public.intercorrencias_legado_consulta() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN RAISE EXCEPTION 'Módulo anterior somente para consulta. Use Intercorrências de Saúde.'; END $$;
CREATE TRIGGER intercorrencias_legado_consulta BEFORE INSERT OR UPDATE OR DELETE ON public.intercorrencias FOR EACH ROW EXECUTE FUNCTION public.intercorrencias_legado_consulta();
CREATE TRIGGER intercorrencias_logs_legado_consulta BEFORE INSERT OR UPDATE OR DELETE ON public.intercorrencias_logs FOR EACH ROW EXECUTE FUNCTION public.intercorrencias_legado_consulta();