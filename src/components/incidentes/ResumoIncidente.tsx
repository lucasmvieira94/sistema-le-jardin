import type { ReactNode } from "react";
import { AlertTriangle, CheckSquare, Square } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatarTimestampDataHora } from "@/utils/formatTimestamp";
import {
  ACOMPANHANTE, CHECKLIST_TRANSFERENCIA, CONTATO_FAMILIAR, GRAVIDADES, STATUS_INCIDENTE, textoSinais, type IncidenteDetalhe,
} from "@/utils/incidentesSaude";

const dh = (v: string | null) => (v ? formatarTimestampDataHora(v) : "—");

function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return <div><dt className="text-xs font-medium text-muted-foreground">{rotulo}</dt><dd className="text-sm">{children || "—"}</dd></div>;
}

/** Topo do evento: protocolo, residente, gravidade e alertas. */
export function CabecalhoIncidente({ d }: { d: IncidenteDetalhe }) {
  const g = GRAVIDADES[d.severity];
  return (
    <Card className={`border-l-4 ${g.borda}`}>
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-semibold">{d.protocol_code}</span>
          <Badge variant="outline" className={g.classe}>{g.rotulo}</Badge>
          <Badge variant="outline" className={STATUS_INCIDENTE[d.status].classe}>{STATUS_INCIDENTE[d.status].rotulo}</Badge>
        </div>
        <div>
          <h2 className="text-lg font-bold leading-tight">{d.resident_name}</h2>
          <p className="text-sm text-muted-foreground">{d.residente?.quarto ? `Quarto ${d.residente.quarto} · ` : ""}{d.incident_type} · {d.location}</p>
        </div>
        {d.residente?.condicoes_medicas && (
          <p className="flex gap-2 rounded-md border border-amber-300 bg-amber-50 p-2 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span><strong>Alergias / condições:</strong> {d.residente.condicoes_medicas}</span>
          </p>
        )}
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Campo rotulo="Ocorrência">{dh(d.occurred_at)}</Campo>
          <Campo rotulo="Detecção">{dh(d.detected_at)}</Campo>
          <Campo rotulo="Registrado por">{d.opened_by_name}</Campo>
        </dl>
        <dl className="space-y-3">
          <Campo rotulo="Relato objetivo dos fatos"><span className="whitespace-pre-wrap">{d.factual_description}</span></Campo>
          <Campo rotulo="Condutas imediatas adotadas"><span className="whitespace-pre-wrap">{d.immediate_actions}</span></Campo>
        </dl>
      </CardContent>
    </Card>
  );
}

/** Linha do tempo das aferições, da mais antiga para a mais recente. */
export function LinhaTempoSinais({ d }: { d: IncidenteDetalhe }) {
  if (!d.sinais_vitais.length) return <p className="text-sm text-muted-foreground">Nenhuma aferição registrada.</p>;
  return (
    <ol className="space-y-3 border-l-2 border-primary/30 pl-4">
      {d.sinais_vitais.map((s) => (
        <li key={s.id} className="relative">
          <span className="absolute -left-[1.4rem] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
          <p className="text-xs text-muted-foreground">{dh(s.recorded_at)} · {s.recorded_by_name}</p>
          <p className="text-sm font-medium">{textoSinais(s)}</p>
          {s.notes && <p className="text-sm text-muted-foreground">{s.notes}</p>}
        </li>
      ))}
    </ol>
  );
}

/** Resumo completo, somente leitura (coleta de assinaturas e depois do encerramento). */
export default function ResumoIncidente({ d }: { d: IncidenteDetalhe }) {
  const t = d.transferencia;
  return (
    <div className="space-y-4">
      <CabecalhoIncidente d={d} />
      <Card><CardContent className="space-y-3 p-4"><h3 className="font-semibold">Sinais vitais</h3><LinhaTempoSinais d={d} /></CardContent></Card>
      <Card><CardContent className="space-y-3 p-4">
        <h3 className="font-semibold">Comunicação externa</h3>
        <dl className="grid grid-cols-2 gap-3">
          <Campo rotulo="Familiar contatado">{d.family_contacted_name}</Campo>
          <Campo rotulo="Contato">{d.family_contact_status ? `${CONTATO_FAMILIAR[d.family_contact_status]}${d.family_contact_time ? ` · ${dh(d.family_contact_time)}` : ""}` : ""}</Campo>
          <Campo rotulo="Serviço médico acionado">{d.medical_service_called}</Campo>
          <Campo rotulo="Protocolo do atendimento">{d.medical_call_protocol}</Campo>
        </dl>
      </CardContent></Card>
      {t && (
        <Card><CardContent className="space-y-3 p-4">
          <h3 className="font-semibold">Transferência hospitalar</h3>
          <dl className="grid grid-cols-2 gap-3">
            <Campo rotulo="Hospital de destino">{t.destination_hospital}</Campo>
            <Campo rotulo="Transporte">{t.transport_type}</Campo>
            <Campo rotulo="Saída">{dh(t.departure_time)}</Campo>
            <Campo rotulo="Acompanhante">{`${ACOMPANHANTE[t.companion_type]}${t.companion_name ? ` — ${t.companion_name}` : ""}`}</Campo>
          </dl>
          <ul className="grid gap-1 sm:grid-cols-2">
            {CHECKLIST_TRANSFERENCIA.map((i) => (
              <li key={i.campo} className={`flex items-center gap-2 text-sm ${t[i.campo] ? "" : "text-amber-800"}`}>
                {t[i.campo] ? <CheckSquare className="h-4 w-4 text-green-700" /> : <Square className="h-4 w-4" />}
                {i.rotulo}{!t[i.campo] && " (não enviado)"}
              </li>
            ))}
          </ul>
        </CardContent></Card>
      )}
    </div>
  );
}
