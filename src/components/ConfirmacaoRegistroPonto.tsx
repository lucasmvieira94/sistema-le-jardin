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
        className="max-w-sm mx-auto text-center"
        onEscapeKeyDown={(event) => event.preventDefault()}
      >
        <AlertDialogHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Check className="w-8 h-8 text-primary" aria-hidden="true" />
          </div>
          <AlertDialogTitle className="text-xl">{titulo}</AlertDialogTitle>
          <AlertDialogDescription className="text-lg">
            Horário: <span className="font-bold text-primary">{horario}</span>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="rounded-xl bg-primary/5 border border-primary/20 py-4" aria-live="polite">
          {finalizando ? (
            <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" aria-label="Encerrando acesso" />
          ) : (
            <p className="text-4xl font-bold tabular-nums text-primary" role="timer" aria-label={`${segundos} segundos restantes`}>
              {segundos}
            </p>
          )}
          <p className="mt-1 text-sm font-medium">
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
