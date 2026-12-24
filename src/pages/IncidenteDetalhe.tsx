import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { formatInTimeZone } from "date-fns-tz";
import { Activity, Loader2, PenLine, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import MolduraIncidentes, { useContextoIncidentes } from "@/components/incidentes/MolduraIncidentes";
import { CabecalhoIncidente, LinhaTempoSinais } from "@/components/incidentes/ResumoIncidente";
import { useAcaoIncidente, useIncidente } from "@/hooks/useIncidentesSaude";
import { agoraDatetimeLocal } from "@/utils/dateUtils";
import {
  ACOMPANHANTE, CHECKLIST_TRANSFERENCIA, CONTATO_FAMILIAR, SINAIS_VAZIO, TRANSPORTES, itensNaoEnviados,
  paraIsoBrasilia, validarSinais, type CampoChecklist, type FormSinais,
} from "@/utils/incidentesSaude";

const paraCampo = (iso: string | null | undefined) => (iso ? formatInTimeZone(new Date(iso), "America/Sao_Paulo", "yyyy-MM-dd'T'HH:mm") : "");
const CHECK_VAZIO = Object.fromEntries(CHECKLIST_TRANSFERENCIA.map((i) => [i.campo, false])) as Record<CampoChecklist, boolean>;

/** Painel de evolução: sinais vitais, comunicação externa e transferência hospitalar. */
export default function IncidenteDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { base } = useContextoIncidentes();
  const { data: d, isLoading, error } = useIncidente(id);
  const acao = useAcaoIncidente(id);

  const [sinaisAberto, setSinaisAberto] = useState(false);
  const [sinais, setSinais] = useState<FormSinais>(SINAIS_VAZIO);
  const [com, setCom] = useState({ nome: "", hora: "", status: "", servico: "", protocolo: "" });
  const [houveTransf, setHouveTransf] = useState(false);
  const [transf, setTransf] = useState({ hospital: "", transporte: "", saida: "", tipoAcomp: "", nomeAcomp: "", ...CHECK_VAZIO });
  const [carregado, setCarregado] = useState<string | null>(null);

  // Preenche os formulários uma vez por intercorrência, sem apagar o que está sendo digitado.
  useEffect(() => {
    if (!d || carregado === d.id) return;
    setCom({ nome: d.family_contacted_name ?? "", hora: paraCampo(d.family_contact_time), status: d.family_contact_status ?? "", servico: d.medical_service_called ?? "", protocolo: d.medical_call_protocol ?? "" });
    const t = d.transferencia;
    setHouveTransf(!!t);
    setTransf({
      hospital: t?.destination_hospital ?? "", transporte: t?.transport_type ?? "", saida: paraCampo(t?.departure_time) || agoraDatetimeLocal(),
      tipoAcomp: t?.companion_type ?? "", nomeAcomp: t?.companion_name ?? "",
      ...(Object.fromEntries(CHECKLIST_TRANSFERENCIA.map((i) => [i.campo, !!t?.[i.campo]])) as Record<CampoChecklist, boolean>),
    });
    setCarregado(d.id);
  }, [d, carregado]);

  if (isLoading) return <MolduraIncidentes titulo="Intercorrência" voltar={base}><div className="flex justify-center py-10"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div></MolduraIncidentes>;
  if (error || !d) return <MolduraIncidentes titulo="Intercorrência" voltar={base}><p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{(error as Error)?.message ?? "Intercorrência não encontrada."}</p></MolduraIncidentes>;
  if (d.status !== "OPEN") return <Navigate to={`${base}/${d.id}/assinar`} replace />;

  const executar = async (nome: string, args: Record<string, unknown> | undefined, ok?: string) => {
    try { await acao.mutateAsync({ nome, args }); if (ok) toast.success(ok); return true; }
    catch (e) { toast.error((e as Error).message); return false; }
  };

  const salvarSinais = async () => {
    const r = validarSinais(sinais);
    if ("erro" in r) return toast.error(r.erro);
    if (await executar("incidente_registrar_sinais", r.valores, "Aferição registrada.")) { setSinais(SINAIS_VAZIO); setSinaisAberto(false); }
  };

  const salvarComunicacao = (aviso = true) => executar("incidente_salvar_comunicacao", {
    p_family_name: com.nome, p_family_time: paraIsoBrasilia(com.hora), p_family_status: com.status || null,
    p_medical_service: com.servico, p_medical_protocol: com.protocolo,
  }, aviso ? "Comunicação salva." : undefined);

  const salvarTransferencia = async (aviso = true) => {
    const saida = paraIsoBrasilia(transf.saida);
    if (!transf.hospital.trim() || !transf.transporte || !saida || !transf.tipoAcomp) { toast.error("Transferência: informe hospital, transporte, saída e acompanhante."); return false; }
    return executar("incidente_salvar_transferencia", {
      p_destination: transf.hospital, p_transport: transf.transporte, p_departure: saida, p_companion_type: transf.tipoAcomp, p_companion_name: transf.nomeAcomp,
      p_documents: transf.sent_id_documents, p_card: transf.sent_health_card_or_sus, p_medications: transf.sent_medication_list,
      p_allergies: transf.sent_allergies_report, p_copy: transf.sent_incident_copy,
    }, aviso ? "Transferência salva." : undefined);
  };

  const alternarTransferencia = async (ligado: boolean) => {
    if (!ligado && d.transferencia && !(await executar("incidente_remover_transferencia", undefined, "Transferência removida."))) return;
    setHouveTransf(ligado);
  };

  // Salva o que estiver na tela antes de travar o registro para assinatura.
  const coletarAssinaturas = async () => {
    if (!(await salvarComunicacao(false))) return;
    if (houveTransf && !(await salvarTransferencia(false))) return;
    if (await executar("incidente_enviar_assinaturas", undefined, "Registro travado para assinaturas.")) navigate(`${base}/${d.id}/assinar`);
  };

  const naoEnviados = houveTransf ? itensNaoEnviados(transf) : [];
  const campoSinal = (chave: keyof FormSinais, rotulo: string, dica: string, modo: "numeric" | "decimal" | "text" = "numeric") => (
    <div className="space-y-1"><Label htmlFor={`sv-${chave}`}>{rotulo}</Label>
      <Input id={`sv-${chave}`} inputMode={modo} className="h-12" placeholder={dica} value={sinais[chave]} onChange={(e) => setSinais((s) => ({ ...s, [chave]: e.target.value }))} /></div>
  );

  return (
    <MolduraIncidentes titulo={d.protocol_code} subtitulo="Evolução e transferência" voltar={base}>
      <CabecalhoIncidente d={d} />

      <Card><CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-semibold"><Activity className="h-4 w-4" />Sinais vitais</h3>
          <Button size="sm" onClick={() => setSinaisAberto(true)}><Plus className="mr-1 h-4 w-4" />Nova aferição</Button>
        </div>
        <LinhaTempoSinais d={d} />
      </CardContent></Card>

      <Card><CardContent className="space-y-3 p-4">
        <h3 className="font-semibold">Comunicação externa</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1"><Label htmlFor="fam-nome">Familiar contatado</Label><Input id="fam-nome" maxLength={160} value={com.nome} onChange={(e) => setCom({ ...com, nome: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="fam-hora">Horário da ligação</Label><Input id="fam-hora" type="datetime-local" value={com.hora} onChange={(e) => setCom({ ...com, hora: e.target.value })} /></div>
          <div className="space-y-1"><Label>Situação do contato</Label>
            <Select value={com.status} onValueChange={(v) => setCom({ ...com, status: v })}>
              <SelectTrigger aria-label="Situação do contato"><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>{Object.entries(CONTATO_FAMILIAR).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
            </Select></div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1"><Label htmlFor="med-servico">Serviço médico acionado</Label><Input id="med-servico" maxLength={160} placeholder="Ex.: SAMU 192, médico assistente" value={com.servico} onChange={(e) => setCom({ ...com, servico: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="med-prot">Protocolo do atendimento</Label><Input id="med-prot" maxLength={80} value={com.protocolo} onChange={(e) => setCom({ ...com, protocolo: e.target.value })} /></div>
        </div>
        <Button variant="outline" onClick={() => salvarComunicacao()} disabled={acao.isPending}>Salvar comunicação</Button>
      </CardContent></Card>

      <Card><CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="houve-transf" className="text-base font-semibold">Houve transferência hospitalar?</Label>
          <Switch id="houve-transf" checked={houveTransf} onCheckedChange={alternarTransferencia} />
        </div>
        {houveTransf && (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1"><Label htmlFor="tr-hosp">Hospital de destino</Label><Input id="tr-hosp" maxLength={160} value={transf.hospital} onChange={(e) => setTransf({ ...transf, hospital: e.target.value })} /></div>
              <div className="space-y-1"><Label>Transporte</Label>
                <Select value={transf.transporte} onValueChange={(v) => setTransf({ ...transf, transporte: v })}>
                  <SelectTrigger aria-label="Transporte"><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>{TRANSPORTES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select></div>
              <div className="space-y-1"><Label htmlFor="tr-saida">Horário de saída</Label><Input id="tr-saida" type="datetime-local" value={transf.saida} onChange={(e) => setTransf({ ...transf, saida: e.target.value })} /></div>
              <div className="space-y-1"><Label>Acompanhante</Label>
                <Select value={transf.tipoAcomp} onValueChange={(v) => setTransf({ ...transf, tipoAcomp: v })}>
                  <SelectTrigger aria-label="Acompanhante"><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>{Object.entries(ACOMPANHANTE).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                </Select></div>
              <div className="space-y-1 sm:col-span-2"><Label htmlFor="tr-acomp">Nome do acompanhante</Label><Input id="tr-acomp" maxLength={160} value={transf.nomeAcomp} onChange={(e) => setTransf({ ...transf, nomeAcomp: e.target.value })} /></div>
            </div>
            <fieldset className="space-y-2 rounded-lg border p-3">
              <legend className="px-1 text-sm font-semibold">Checklist de saída (5 itens)</legend>
              {CHECKLIST_TRANSFERENCIA.map((i) => (
                <label key={i.campo} className="flex min-h-10 items-center gap-3 text-sm">
                  <Checkbox checked={transf[i.campo]} onCheckedChange={(v) => setTransf({ ...transf, [i.campo]: v === true })} />{i.rotulo}
                </label>
              ))}
              {naoEnviados.length > 0 && <p className="text-sm text-amber-800">Ainda não enviado: {naoEnviados.join(", ")}. O que ficar desmarcado sai no relatório como não enviado.</p>}
            </fieldset>
            <Button variant="outline" onClick={() => salvarTransferencia()} disabled={acao.isPending}>Salvar transferência</Button>
          </div>
        )}
      </CardContent></Card>

      <Button size="lg" className="h-14 w-full text-base font-bold" onClick={coletarAssinaturas} disabled={acao.isPending}>
        {acao.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <PenLine className="mr-2 h-5 w-5" />}Coletar Assinaturas
      </Button>
      <p className="text-center text-xs text-muted-foreground">Ao coletar assinaturas, o registro fica travado para edição.</p>

      <Dialog open={sinaisAberto} onOpenChange={setSinaisAberto}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Nova aferição</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            {campoSinal("pa", "PA (mmHg)", "120x80", "text")}
            {campoSinal("fc", "FC (bpm)", "80")}
            {campoSinal("fr", "FR (irpm)", "18")}
            {campoSinal("spo2", "SpO₂ (%)", "97")}
            {campoSinal("temp", "Temp (°C)", "36,5", "decimal")}
            {campoSinal("hgt", "HGT (mg/dL)", "110")}
          </div>
          <div className="space-y-1"><Label htmlFor="sv-obs">Observações</Label><Textarea id="sv-obs" rows={2} maxLength={1000} value={sinais.obs} onChange={(e) => setSinais((s) => ({ ...s, obs: e.target.value }))} /></div>
          <DialogFooter><Button className="h-12 w-full" onClick={salvarSinais} disabled={acao.isPending}>Registrar aferição</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </MolduraIncidentes>
  );
}
