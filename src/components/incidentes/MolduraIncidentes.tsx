import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFuncionarioSession } from "@/hooks/useFuncionarioSession";
import { useEmbutidoPortal } from "@/components/cuidados/PortalCuidadosContexto";
import { baseIncidentes } from "@/utils/incidentesSaude";

/** No portal do colaborador, exige a sessão do código de 4 dígitos (volta ao início se venceu). */
function SessaoPortal() { useFuncionarioSession(); return null; }

/** Onde as telas estão abertas: gestão (menu lateral), portal do colaborador ou dentro do Portal de Cuidados. */
export function useContextoIncidentes() {
  const { pathname } = useLocation();
  const embutido = useEmbutidoPortal();
  const base = baseIncidentes(pathname);
  return { base, gestao: base === "/gestao-intercorrencias", embutido };
}

/**
 * Moldura comum das telas de intercorrência: mesmo cabeçalho no portal,
 * só o título na gestão e nada além do conteúdo dentro do Portal de Cuidados.
 */
export default function MolduraIncidentes({ titulo, subtitulo, voltar, children }: {
  titulo: string; subtitulo?: string; voltar?: string; children: ReactNode;
}) {
  const navigate = useNavigate();
  const { gestao, embutido } = useContextoIncidentes();

  if (gestao) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex items-start gap-2">
          {voltar && <Button variant="ghost" size="icon" onClick={() => navigate(voltar)} aria-label="Voltar"><ArrowLeft className="h-5 w-5" /></Button>}
          <div><h1 className="text-2xl font-bold">{titulo}</h1>{subtitulo && <p className="text-muted-foreground">{subtitulo}</p>}</div>
        </div>
        {children}
      </div>
    );
  }
  if (embutido) return <div className="space-y-4"><SessaoPortal />{children}</div>;
  return (
    <div className="min-h-screen bg-background">
      <SessaoPortal />
      <header className="sticky top-0 z-40 border-b bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <Button variant="secondary" size="icon" onClick={() => navigate(voltar ?? "/")} aria-label="Voltar"><ArrowLeft className="h-5 w-5" /></Button>
          <HeartPulse className="h-6 w-6 shrink-0" />
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold leading-tight sm:text-lg">{titulo}</h1>
            {subtitulo && <p className="truncate text-xs opacity-90">{subtitulo}</p>}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-4">{children}</main>
    </div>
  );
}
