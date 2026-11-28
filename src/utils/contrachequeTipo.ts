/** Tipos de contracheque: mensal e as duas parcelas do 13º salário (mesmos valores aceitos pelo banco). */
export type TipoContracheque = 'mensal' | '13_1' | '13_2';

export const TIPOS_CONTRACHEQUE: { valor: TipoContracheque; rotulo: string }[] = [
  { valor: 'mensal', rotulo: 'Mensal' },
  { valor: '13_1', rotulo: '13º salário — 1ª parcela' },
  { valor: '13_2', rotulo: '13º salário — 2ª parcela' },
];

/** Título exibido (espelha a função SQL titulo_contracheque). */
export function tituloContracheque(tipo: string, mes: number, ano: number): string {
  if (tipo === '13_1') return `13º salário 1ª parcela ${ano}`;
  if (tipo === '13_2') return `13º salário 2ª parcela ${ano}`;
  return `Contracheque ${String(mes).padStart(2, '0')}/${ano}`;
}

/** Sufixo do arquivo para que o 13º não sobrescreva o holerite mensal do mesmo mês. */
export function sufixoArquivoContracheque(tipo: string): string {
  return tipo === 'mensal' ? '' : `-${tipo === '13_1' ? '13-1' : '13-2'}`;
}
