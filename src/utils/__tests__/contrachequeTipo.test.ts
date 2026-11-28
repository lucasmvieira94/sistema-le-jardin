import { describe, it, expect } from 'vitest';
import { tituloContracheque, sufixoArquivoContracheque } from '../contrachequeTipo';

describe('contracheque do 13º', () => {
  it('títulos por tipo', () => {
    expect(tituloContracheque('mensal', 3, 2026)).toBe('Contracheque 03/2026');
    expect(tituloContracheque('13_1', 11, 2026)).toBe('13º salário 1ª parcela 2026');
    expect(tituloContracheque('13_2', 12, 2026)).toBe('13º salário 2ª parcela 2026');
  });
  it('arquivos do 13º não colidem com o mensal', () => {
    const s = new Set(['mensal', '13_1', '13_2'].map(sufixoArquivoContracheque));
    expect(s.size).toBe(3);
  });
});
