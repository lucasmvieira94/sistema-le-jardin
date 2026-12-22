import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, Archive, ChevronRight, Loader2, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import MolduraIncidentes, { useContextoIncidentes } from "@/components/incidentes/MolduraIncidentes";
import { useIncidentes } from "@/hooks/useIncidentesSaude";
import { formatarTimestampDataHora } from "@/utils/formatTimestamp";
import { GRAVIDADES, STATUS_INCIDENTE, encerrado, pendenciasAssinatura, type StatusIncidente } from "@/utils/incidentesSaude";

const ABAS: StatusIncidente[] = ["OPEN", "PENDING_SIGNATURES", "CLOSED", "TRANSFERRED"];

/** Painel do módulo: abertura rápida e intercorrências por situação. */
export default function IncidentesSaude() {
  const navigate = useNavigate();
  const { base, gestao } = useContextoIncidentes();
  const [params, setParams] = useSearchParams();
  const aba = (ABAS.includes(params.get("situacao") as StatusIncidente) ? params.get("situacao") : "OPEN") as StatusIncidente;
  const { data, isLoading, error } = useIncidentes();
  const lista = (data ?? []).filter((i) => i.status === aba);
  const total = (s: StatusIncidente) => (data ?? []).filter((i) => i.status === s).length;

  return (
    <MolduraIncidentes titulo="Intercorrências de Saúde" subtitulo="Registro, evolução e transferência hospitalar">
      <Button size="lg" variant="destructive" className="h-14 w-full text-base font-bold" onClick={() => navigate(`${base}/nova`)}>
        <Plus className="mr-2 h-6 w-6" /> Nova Intercorrência
      </Button>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label="Situação">
        {ABAS.map((s) => (
          <button key={s} role="tab" aria-selected={aba === s}
            onClick={() => setParams((p) => { const n = new URLSearchParams(p); n.set("situacao", s); return n; }, { replace: true })}
            className={`min-h-12 rounded-lg border px-2 py-2 text-sm font-medium transition ${aba === s ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}>
            {STATUS_INCIDENTE[s].aba} <span className="opacity-80">({total(s)})</span>
          </button>
        ))}
      </div>

      {isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
        : error ? <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{(error as Error).message}</p>
        : lista.length === 0 ? <Card><CardContent className="p-8 text-center text-muted-foreground">Nenhuma intercorrência nesta situação.</CardContent></Card>
        : (
          <ul className="space-y-3">
            {lista.map((i) => {
              const g = GRAVIDADES[i.severity];
              const falta = i.status === "PENDING_SIGNATURES" ? pendenciasAssinatura(i.papeis_assinados) : [];
              return (
                <li key={i.id}>
                  <Link to={`${base}/${i.id}${i.status === "OPEN" ? "" : "/assinar"}`} className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Card className={`border-l-4 ${g.borda} transition hover:shadow-md`}>
                      <CardContent className="flex items-center gap-3 p-4">
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold">{i.protocol_code}</span>
                            <Badge variant="outline" className={g.classe}>{g.rotulo}</Badge>
                          </div>
                          <p className="truncate font-semibold">{i.resident_name}</p>
                          <p className="text-sm text-muted-foreground">{i.incident_type} · {formatarTimestampDataHora(i.occurred_at)}</p>
                          {i.status === "PENDING_SIGNATURES" && (
                            <div className="flex flex-wrap gap-1.5">
                              {falta.length === 0
                                ? <Badge variant="outline" className="border-green-300 bg-green-100 text-green-800">Assinaturas completas — pronta para encerrar</Badge>
                                : falta.map((f) => <Badge key={f} variant="outline" className="border-amber-300 bg-amber-100 text-amber-900"><AlertTriangle className="mr-1 h-3 w-3" />Aguarda {f}</Badge>)}
                            </div>
                          )}
                          {encerrado(i.status) && <p className="text-xs text-muted-foreground">{i.papeis_assinados.length} assinatura(s)</p>}
                        </div>
                        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
                      </CardContent>
                    </Card>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

      {gestao && (
        <Button variant="outline" asChild><Link to="/gestao-intercorrencias/anteriores"><Archive className="mr-2 h-4 w-4" />Registros do módulo anterior (consulta)</Link></Button>
      )}
    </MolduraIncidentes>
  );
}
