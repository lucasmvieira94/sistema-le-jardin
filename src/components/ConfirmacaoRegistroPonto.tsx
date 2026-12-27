import { useEffect, useRef, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  iniciarContagemConfirmacao,
  TEMPO_CONFIRMACAO_PONTO_SEGUNDOS,
} from '@/utils/confirmacaoPonto';

interface ConfirmacaoRegistroPontoProps {
  aberto: boolean;
  titulo: string;
  horario: string;
  onConcluir: () => void;
}

/** Confirmação sem ação manual: ao final da contagem, o aparelho volta ao acesso por PIN. */
export default function ConfirmacaoRegistroPonto({
  aberto,
  titulo,
  horario,
  onConcluir,
}: ConfirmacaoRegistroPontoProps) {
  const [segundos, setSegundos] = useState(TEMPO_CONFIRMACAO_PONTO_SEGUNDOS);
  const [finalizando, setFinalizando] = useState(false);
  const concluirRef = useRef(onConcluir);
  concluirRef.current = onConcluir;

  useEffect(() => {
    if (!aberto) return;
    setSegundos(TEMPO_CONFIRMACAO_PONTO_SEGUNDOS);
    setFinalizando(false);

    return iniciarContagemConfirmacao({
      aoTicar: setSegundos,
      aoConcluir: () => {
        setFinalizando(true);
        concluirRef.current();
      },
    });
  }, [aberto]);

  return (
    <AlertDialog open={aberto} onOpenChange={() => { /* a saída é somente automática */ }}>
      <AlertDialogContent
        className="max-w-md mx-auto text-center p-7 sm:p-8"
        onEscapeKeyDown={(event) => event.preventDefault()}
      >
        <AlertDialogHeader className="text-center">
          <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-5">
            <Check className="w-10 h-10 text-primary" aria-hidden="true" />
          </div>
          <AlertDialogTitle className="text-3xl sm:text-4xl font-extrabold leading-tight text-primary">{titulo}</AlertDialogTitle>
          <AlertDialogDescription className="text-base text-muted-foreground">
            Horário registrado
            <span className="mt-1 block text-5xl sm:text-6xl font-extrabold tabular-nums tracking-tight text-foreground">{horario}</span>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="rounded-xl bg-muted/40 border border-border py-3" aria-live="polite">
          {finalizando ? (
            <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" aria-label="Encerrando acesso" />
          ) : (
            <p className="text-2xl font-bold tabular-nums text-muted-foreground" role="timer" aria-label={`${segundos} segundos restantes`}>
              {segundos}
            </p>
          )}
          <p className="mt-1 text-xs font-medium text-muted-foreground">
            {finalizando
              ? 'Encerrando seu acesso...'
              : `Voltando ao início em ${segundos} ${segundos === 1 ? 'segundo' : 'segundos'}`}
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          Seu registro já foi salvo. Não é necessário tocar em nada.
        </p>
      </AlertDialogContent>
    </AlertDialog>
  );
}
