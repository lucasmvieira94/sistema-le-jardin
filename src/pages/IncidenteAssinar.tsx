import { Navigate, useParams } from "react-router-dom";
import { CheckCircle2, FileText, Loader2, Lock, PenLine, ShieldCheck, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import MolduraIncidentes, { useContextoIncidentes } from "@/components/incidentes/MolduraIncidentes";
import ResumoIncidente from "@/components/incidentes/ResumoIncidente";
import { useAcaoIncidente, useIncidente } from "@/hooks/useIncidentesSaude";
import { formatarTimestampDataHora } from "@/utils/formatTimestamp";
import { imprimirRelatorioIncidente, urlValidacao, type TipoRelatorio } from "@/utils/incidenteRelatorio";
import { DOMINIO_VALIDACAO, PAPEIS, TERMO_ANUENCIA, encerrado, pendenciasAssinatura } from "@/utils/incidentesSaude";

/** Coleta de anuência, encerramento e emissão das vias oficiais. */
export default function IncidenteAssinar() {
  const { id } = useParams();
  const { base, gestao } = useContextoIncidentes();
  const { data: d, isLoading, error } = useIncidente(id);
  const acao = useAcaoIncidente(id);

  if (isLoading) return <MolduraIncidentes titulo="Assinaturas" voltar={base}><div className="flex justify-center py-10"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div></MolduraIncidentes>;
  if (error || !d) return <MolduraIncidentes titulo="Assinaturas" voltar={base}><p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{(error as Error)?.message ?? "Intercorrência não encontrada."}</p></MolduraIncidentes>;
  if (d.status === "OPEN") return <Navigate to={`${base}/${d.id}`} replace />;

  const fechado = encerrado(d.status);
  const falta = pendenciasAssinatura(d.assinaturas.map((a) => a.role_at_event));
  const executar = async (nome: string, args: Record<string, unknown> | undefined, ok: string) => {
    try { await acao.mutateAsync({ nome, args }); toast.success(ok); } catch (e) { toast.error((e as Error).message); }
  };
  const imprimir = async (tipo: TipoRelatorio) => { try { await imprimirRelatorioIncidente(d, tipo); } catch (e) { toast.error((e as Error).message); } };

  return (
    <MolduraIncidentes titulo={d.protocol_code} subtitulo={fechado ? "Registro encerrado" : "Coleta de anuência"} voltar={base}>
      <p className="flex items-center gap-2 rounded-md border bg-muted p-3 text-sm"><Lock className="h-4 w-4 shrink-0" />{fechado ? "Registro encerrado e imutável: nenhum campo pode ser alterado ou excluído." : "Registro travado para edição durante a coleta de assinaturas."}</p>
      <ResumoIncidente d={d} />

      <Card><CardContent className="space-y-4 p-4">
        <h3 className="font-semibold">Termo de anuência e veracidade</h3>
        <p className="rounded-md border-l-4 border-primary bg-primary/5 p-3 text-sm italic">{TERMO_ANUENCIA}</p>
        <div>
          <h4 className="mb-2 text-sm font-semibold">Assinaturas coletadas ({d.assinaturas.length})</h4>
          {d.assinaturas.length === 0 ? <p className="text-sm text-muted-foreground">Ninguém assinou ainda.</p> : (
            <ul className="space-y-2">
              {d.assinaturas.map((a) => (
                <li key={a.id} className="flex gap-2 rounded-md border p-2.5 text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
                  <div className="min-w-0"><p className="font-medium">{a.signer_name}</p><p className="text-muted-foreground">{PAPEIS[a.role_at_event]} · {formatarTimestampDataHora(a.signed_at)}</p><p className="break-all font-mono text-[10px] text-muted-foreground">{a.signature_hash}</p></div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!fechado && (
          <>
            {falta.length > 0 && <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Para encerrar ainda falta a assinatura de: {falta.join(" e ")}.</p>}
            {d.contexto.papel === null ? (
              <p className="rounded-md border bg-muted p-3 text-sm">A assinatura é feita por cada profissional no portal do colaborador, com o próprio código de 4 dígitos. Pela gestão você acompanha e encerra.</p>
            ) : d.contexto.ja_assinou ? (
              <p className="flex items-center gap-2 text-sm text-green-800"><CheckCircle2 className="h-4 w-4" />Você já assinou como {PAPEIS[d.contexto.papel]}.</p>
            ) : (
              <Button size="lg" className="h-14 w-full text-base font-bold" disabled={acao.isPending}
                onClick={() => executar("incidente_assinar", { p_device: navigator.userAgent }, "Assinatura registrada.")}>
                <PenLine className="mr-2 h-5 w-5" />Confirmar Anuência e Assinar
              </Button>
            )}
            {d.contexto.papel && !d.contexto.ja_assinou && <p className="text-center text-xs text-muted-foreground">{d.contexto.nome} assina como {PAPEIS[d.contexto.papel]}. Outra pessoa? Ela entra com o próprio código para assinar.</p>}

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="lg" variant="destructive" className="h-14 w-full text-base font-bold" disabled={!d.pode_encerrar || acao.isPending}><ShieldCheck className="mr-2 h-5 w-5" />Encerrar e Gerar Relatório Oficial</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader><AlertDialogTitle>Encerrar a intercorrência?</AlertDialogTitle><AlertDialogDescription>Depois de encerrada, nada mais pode ser alterado ou excluído. O relatório oficial recebe um código de integridade e um QR Code de validação.</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>Voltar</AlertDialogCancel><AlertDialogAction onClick={() => executar("incidente_encerrar", { p_base_url: DOMINIO_VALIDACAO }, "Intercorrência encerrada.")}>Encerrar</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="outline" className="w-full" disabled={acao.isPending}><Undo2 className="mr-2 h-4 w-4" />Voltar para edição</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader><AlertDialogTitle>Voltar para edição?</AlertDialogTitle><AlertDialogDescription>Como o conteúdo vai mudar, as assinaturas já coletadas são descartadas e precisam ser feitas de novo.</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => executar("incidente_reabrir", undefined, "Registro liberado para edição.")}>Voltar para edição</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </CardContent></Card>

      {fechado && d.document_hash_sha256 && (
        <Card><CardContent className="space-y-3 p-4">
          <h3 className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-5 w-5 text-green-700" />Relatório oficial</h3>
          <p className="text-sm text-muted-foreground">Encerrado em {d.closed_at ? formatarTimestampDataHora(d.closed_at) : "—"}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button className="h-auto min-h-12 whitespace-normal py-2" onClick={() => imprimir("completo")}><FileText className="mr-2 h-4 w-4 shrink-0" />Gerar Relatório Completo (Família / Arquivo)</Button>
            <Button variant="outline" className="h-auto min-h-12 whitespace-normal py-2" onClick={() => imprimir("transferencia")}><FileText className="mr-2 h-4 w-4 shrink-0" />Gerar Resumo de Transferência (Equipe Médica / Hospital)</Button>
          </div>
          <div><p className="text-xs font-medium text-muted-foreground">Código SHA-256</p><p className="break-all font-mono text-xs">{d.document_hash_sha256}</p></div>
          <a className="break-all text-sm text-primary underline" href={`/validar/${d.document_hash_sha256}`} target="_blank" rel="noopener noreferrer">{urlValidacao(d.document_hash_sha256)}</a>
          {gestao && <p className="text-xs text-muted-foreground">Na impressão, escolha "Salvar como PDF" para guardar o arquivo.</p>}
        </CardContent></Card>
      )}
    </MolduraIncidentes>
  );
}
