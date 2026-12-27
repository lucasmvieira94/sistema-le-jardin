import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Loader2, ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { rpcIncidente } from "@/hooks/useIncidentesSaude";
import { formatarTimestampDataHora } from "@/utils/formatTimestamp";
import { PAPEIS, type PapelAssinatura } from "@/utils/incidentesSaude";

interface Validacao {
  valido: boolean; integro?: boolean; protocolo?: string; status?: string; encerrado_em?: string;
  residente_iniciais?: string; hash?: string;
  assinaturas?: { nome: string; papel: PapelAssinatura; assinado_em: string }[];
}

/** Página pública aberta pelo QR Code do relatório: mostra só o mínimo para atestar a autenticidade. */
export default function ValidarIncidente() {
  const { hash = "" } = useParams();
  const formato = /^[0-9a-fA-F]{64}$/.test(hash);
  const { data, isLoading, error } = useQuery({
    queryKey: ["validar-incidente", hash],
    queryFn: () => rpcIncidente<Validacao>("incidente_validar", { p_hash: hash }),
    enabled: formato, retry: 1,
  });

  return (
    <main className="flex min-h-screen items-start justify-center bg-background px-4 py-10">
      <div className="w-full max-w-xl space-y-5">
        <header className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold">Validação de Documento</h1>
          <p className="text-sm text-muted-foreground">Le Jardin Residencial Sênior · Intercorrências de Saúde</p>
        </header>

        {formato && isLoading && <div className="flex justify-center py-10"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}

        {formato && error && (
          <div role="alert" className="flex gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900"><ShieldAlert className="h-6 w-6 shrink-0" /><p>Não foi possível consultar agora. Verifique a conexão e tente de novo.</p></div>
        )}

        {(!formato || (data && !data.valido)) && (
          <div role="alert" className="flex gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800">
            <ShieldX className="h-7 w-7 shrink-0" />
            <div><p className="font-semibold">Documento inválido</p><p className="text-sm">Este código não corresponde a nenhum relatório emitido pelo Le Jardin Residencial Sênior.</p></div>
          </div>
        )}

        {data?.valido && !data.integro && (
          <div role="alert" className="flex gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800">
            <ShieldX className="h-7 w-7 shrink-0" />
            <div><p className="font-semibold">Integridade não confirmada</p><p className="text-sm">O registro foi localizado, mas o conteúdo não confere com o código emitido. Procure o residencial.</p></div>
          </div>
        )}

        {data?.valido && data.integro && (
          <>
            <div className="flex gap-3 rounded-lg border border-green-300 bg-green-50 p-4 text-green-900">
              <ShieldCheck className="h-8 w-8 shrink-0" />
              <p className="text-lg font-semibold leading-snug">Documento Autêntico e Íntegro — Le Jardin Residencial Sênior</p>
            </div>
            <Card><CardContent className="space-y-4 p-5">
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-xs text-muted-foreground">Protocolo</dt><dd className="font-mono font-semibold">{data.protocolo}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Encerrado em</dt><dd>{data.encerrado_em ? formatarTimestampDataHora(data.encerrado_em) : "—"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Residente (iniciais)</dt><dd>{data.residente_iniciais}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Situação</dt><dd>{data.status === "TRANSFERRED" ? "Encerrada com transferência hospitalar" : "Encerrada"}</dd></div>
              </dl>
              <div>
                <h2 className="mb-2 text-sm font-semibold">Profissionais que assinaram</h2>
                <ul className="space-y-1.5 text-sm">
                  {(data.assinaturas ?? []).map((a, i) => <li key={i} className="rounded-md border p-2"><span className="font-medium">{a.nome}</span> — {PAPEIS[a.papel] ?? a.papel}<br /><span className="text-xs text-muted-foreground">{formatarTimestampDataHora(a.assinado_em)}</span></li>)}
                </ul>
              </div>
              <p className="text-xs text-muted-foreground">Esta consulta confirma a integridade do registro original no sistema. Compare os dados desta consulta com a via recebida.</p>
              <div><h2 className="text-xs text-muted-foreground">Código SHA-256</h2><p className="break-all font-mono text-xs">{data.hash}</p></div>
            </CardContent></Card>
          </>
        )}
      </div>
    </main>
  );
}
