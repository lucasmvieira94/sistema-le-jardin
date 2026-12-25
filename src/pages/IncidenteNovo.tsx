import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import MolduraIncidentes, { useContextoIncidentes } from "@/components/incidentes/MolduraIncidentes";
import { useAcaoIncidente, useResidentesIncidente } from "@/hooks/useIncidentesSaude";
import { agoraDatetimeLocal } from "@/utils/dateUtils";
import { filtrarResidentes } from "@/utils/portalCuidados";
import { GRAVIDADES, LOCAIS_INCIDENTE, TIPOS_INCIDENTE, paraIsoBrasilia, type Gravidade } from "@/utils/incidentesSaude";

const iniciais = (nome: string) => nome.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");

/** Grade de botões grandes, de seleção única (uso rápido no celular). */
function Opcoes<T extends string>({ titulo, opcoes, valor, onChange, classeAtiva }: {
  titulo: string; opcoes: readonly { valor: T; rotulo: string }[]; valor: T | ""; onChange: (v: T) => void; classeAtiva?: (v: T) => string;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold">{titulo}</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {opcoes.map((o) => (
          <button key={o.valor} type="button" aria-pressed={valor === o.valor} onClick={() => onChange(o.valor)}
            className={`min-h-14 rounded-lg border-2 px-3 py-2 text-sm font-semibold transition active:scale-[0.98] ${valor === o.valor ? classeAtiva?.(o.valor) ?? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"}`}>
            {o.rotulo}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Abertura rápida de intercorrência, pensada para celular/tablet em situação de urgência. */
export default function IncidenteNovo() {
  const navigate = useNavigate();
  const { base } = useContextoIncidentes();
  const residentes = useResidentesIncidente();
  const abrir = useAcaoIncidente();
  const [busca, setBusca] = useState("");
  const [residenteId, setResidenteId] = useState("");
  const [tipo, setTipo] = useState<(typeof TIPOS_INCIDENTE)[number] | "">("");
  const [local, setLocal] = useState<(typeof LOCAIS_INCIDENTE)[number] | "">("");
  const [gravidade, setGravidade] = useState<Gravidade | "">("");
  const [ocorrido, setOcorrido] = useState(agoraDatetimeLocal);
  const [detectado, setDetectado] = useState(agoraDatetimeLocal);
  const [relato, setRelato] = useState("");
  const [condutas, setCondutas] = useState("");

  const escolhido = residentes.data?.find((r) => r.id === residenteId);
  const lista = filtrarResidentes(residentes.data ?? [], busca);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const quando = paraIsoBrasilia(ocorrido), visto = paraIsoBrasilia(detectado);
    if (!residenteId) return toast.error("Selecione o residente.");
    if (!tipo || !local || !gravidade) return toast.error("Selecione o tipo, o local e a gravidade.");
    if (!quando || !visto) return toast.error("Informe a data e a hora da ocorrência e da detecção.");
    if (!relato.trim() || !condutas.trim()) return toast.error("Escreva o relato dos fatos e as condutas imediatas.");
    try {
      const r = (await abrir.mutateAsync({ nome: "incidente_abrir", args: {
        p_resident_id: residenteId, p_severity: gravidade, p_incident_type: tipo, p_location: local,
        p_occurred_at: quando, p_detected_at: visto, p_description: relato, p_actions: condutas,
      } })) as { id: string; protocol_code: string };
      toast.success(`Intercorrência ${r.protocol_code} aberta.`);
      navigate(`${base}/${r.id}`, { replace: true });
    } catch (err) { toast.error((err as Error).message); }
  };

  return (
    <MolduraIncidentes titulo="Nova Intercorrência" subtitulo="Abertura rápida" voltar={base}>
      <form onSubmit={enviar} className="space-y-6">
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold">Residente</legend>
          {escolhido ? (
            <div className="space-y-2 rounded-lg border-2 border-primary bg-primary/5 p-3">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">{iniciais(escolhido.nome_completo)}</span>
                <div className="min-w-0 flex-1"><p className="truncate font-semibold">{escolhido.nome_completo}</p><p className="text-sm text-muted-foreground">{escolhido.quarto ? `Quarto ${escolhido.quarto}` : "Quarto não informado"}</p></div>
                <Button type="button" variant="outline" size="sm" onClick={() => setResidenteId("")}>Trocar</Button>
              </div>
              {escolhido.condicoes_medicas && (
                <p className="flex gap-2 rounded-md border border-amber-300 bg-amber-50 p-2 text-sm text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span><strong>Alergias / condições:</strong> {escolhido.condicoes_medicas}</span></p>
              )}
            </div>
          ) : (
            <>
              <div className="relative"><Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" /><Input className="h-12 pl-9" placeholder="Buscar por nome ou quarto" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar residente" /></div>
              {residentes.isLoading ? <div className="flex justify-center py-4"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                : residentes.error ? <p role="alert" className="text-sm text-destructive">{(residentes.error as Error).message}</p>
                : <ul className="max-h-72 space-y-1.5 overflow-y-auto rounded-lg border p-1.5">
                    {lista.length === 0 && <li className="p-3 text-center text-sm text-muted-foreground">Nenhum residente encontrado.</li>}
                    {lista.map((r) => (
                      <li key={r.id}><button type="button" onClick={() => setResidenteId(r.id)} className="flex min-h-14 w-full items-center gap-3 rounded-md p-2 text-left hover:bg-muted">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{iniciais(r.nome_completo)}</span>
                        <span className="min-w-0 flex-1"><span className="block truncate font-medium">{r.nome_completo}</span><span className="block text-xs text-muted-foreground">{r.quarto ? `Quarto ${r.quarto}` : "Quarto não informado"}</span></span>
                        {r.condicoes_medicas && <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-label="Tem alergias ou condições registradas" />}
                      </button></li>
                    ))}
                  </ul>}
            </>
          )}
        </fieldset>

        <Opcoes titulo="Tipo de intercorrência" opcoes={TIPOS_INCIDENTE.map((t) => ({ valor: t, rotulo: t }))} valor={tipo} onChange={(v) => setTipo(v as (typeof TIPOS_INCIDENTE)[number])} />
        <Opcoes titulo="Local" opcoes={LOCAIS_INCIDENTE.map((l) => ({ valor: l, rotulo: l }))} valor={local} onChange={(v) => setLocal(v as (typeof LOCAIS_INCIDENTE)[number])} />
        <Opcoes titulo="Gravidade" opcoes={(Object.keys(GRAVIDADES) as Gravidade[]).map((g) => ({ valor: g, rotulo: GRAVIDADES[g].rotulo }))} valor={gravidade} onChange={(v) => setGravidade(v as Gravidade)} classeAtiva={(g) => GRAVIDADES[g].ativo} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5"><Label htmlFor="ocorrido">Data e hora da ocorrência</Label><Input id="ocorrido" type="datetime-local" className="h-12" value={ocorrido} onChange={(e) => setOcorrido(e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="detectado">Data e hora da detecção</Label><Input id="detectado" type="datetime-local" className="h-12" value={detectado} onChange={(e) => setDetectado(e.target.value)} /></div>
        </div>
        <div className="space-y-1.5"><Label htmlFor="relato">Relato objetivo dos fatos</Label><Textarea id="relato" rows={4} maxLength={4000} value={relato} onChange={(e) => setRelato(e.target.value)} placeholder="O que aconteceu, como foi encontrado, o que foi observado. Sem suposições." /></div>
        <div className="space-y-1.5"><Label htmlFor="condutas">Condutas imediatas adotadas</Label><Textarea id="condutas" rows={3} maxLength={4000} value={condutas} onChange={(e) => setCondutas(e.target.value)} placeholder="O que foi feito logo em seguida." /></div>

        <Button type="submit" size="lg" variant="destructive" className="h-14 w-full text-base font-bold" disabled={abrir.isPending}>
          {abrir.isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}Abrir intercorrência
        </Button>
      </form>
    </MolduraIncidentes>
  );
}
