import { afterEach, describe, expect, it, vi } from 'vitest';
import { iniciarContagemConfirmacao, TEMPO_CONFIRMACAO_PONTO_SEGUNDOS } from '../confirmacaoPonto';

describe('confirmação automática do registro de ponto', () => {
  afterEach(() => vi.useRealTimers());

  it('mostra três segundos e conclui uma única vez sem clique', () => {
    vi.useFakeTimers();
    const aoTicar = vi.fn();
    const aoConcluir = vi.fn();
    const cancelar = iniciarContagemConfirmacao({ aoTicar, aoConcluir });

    expect(TEMPO_CONFIRMACAO_PONTO_SEGUNDOS).toBe(3);
    expect(aoTicar).toHaveBeenLastCalledWith(3);
    vi.advanceTimersByTime(2000);
    expect(aoTicar).toHaveBeenLastCalledWith(1);
    expect(aoConcluir).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1000);
    expect(aoTicar).toHaveBeenLastCalledWith(0);
    expect(aoConcluir).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(3000);
    expect(aoConcluir).toHaveBeenCalledTimes(1);
    cancelar();
  });

  it('não conclui depois que a janela é desmontada', () => {
    vi.useFakeTimers();
    const aoConcluir = vi.fn();
    const cancelar = iniciarContagemConfirmacao({ aoTicar: vi.fn(), aoConcluir });

    cancelar();
    vi.advanceTimersByTime(10000);

    expect(aoConcluir).not.toHaveBeenCalled();
  });
});
