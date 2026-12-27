/** Tempo em que a confirmação fica visível antes de liberar o aparelho compartilhado. */
export const TEMPO_CONFIRMACAO_PONTO_SEGUNDOS = 5;

interface ContagemConfirmacao {
  aoTicar: (segundos: number) => void;
  aoConcluir: () => void;
  aCadaMs?: number;
}

/**
 * Conta cinco segundos uma única vez e devolve a limpeza do temporizador.
 * A conclusão não depende de clique, evitando que o próximo usuário veja a sessão anterior.
 */
export function iniciarContagemConfirmacao({
  aoTicar,
  aoConcluir,
  aCadaMs = 1000,
}: ContagemConfirmacao): () => void {
  let segundos = TEMPO_CONFIRMACAO_PONTO_SEGUNDOS;
  aoTicar(segundos);

  const temporizador = setInterval(() => {
    segundos -= 1;
    aoTicar(segundos);
    if (segundos === 0) {
      clearInterval(temporizador);
      aoConcluir();
    }
  }, aCadaMs);

  return () => clearInterval(temporizador);
}
