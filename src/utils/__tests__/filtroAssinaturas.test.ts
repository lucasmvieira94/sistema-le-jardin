import { describe, it, expect } from 'vitest';
import type { Envelope } from '@/hooks/useAssinaturas';
import {
  FILTROS_ENVELOPE_PADRAO,
  diaCivil,
  estaNoPeriodo,
  filtrosAtivos,
  filtrarEnvelopes,
  limitesPeriodo,
  resumoPorStatus,
  somarDiasCivis,
  tiposDisponiveis,
} from '../filtroAssinaturas';

// 01/12/2026 09:00 em Brasília.
const AGORA = new Date('2026-12-01T12:00:00Z');

const e = (o: Partial<Envelope>): Envelope => ({
  id: Math.random().toString(),
  titulo: 'Contrato de residente',
  tipo: 'contrato_residente',
  status: 'aguardando',
  hash_documento: 'abc',
  conteudo_html: null,
  mensagem: null,
  expira_em: '2026-12-10T12:00:00Z',
  concluido_em: null,
  created_at: '2026-12-01T10:00:00Z',
  assinatura_signatarios: [],
  ...o,
});

const lista = [
  e({}),
  e({ titulo: 'Distrato de contrato', tipo: 'distrato_residente', status: 'concluido' }),
  e({
    titulo: 'Folha de ponto 11/2026',
    tipo: 'folha_ponto',
    status: 'parcial',
    assinatura_signatarios: [{ nome: 'João da Silva' } as any],
  }),
  // Criado às 21h30 de 30/11 em Brasília: para o fuso UTC seria 01/12.
  e({
    titulo: 'Advertência',
    tipo: 'advertencia',
    status: 'recusado',
    created_at: '2026-12-01T00:30:00Z',
  }),
];

describe('filtros da central de assinaturas', () => {
  it('usa o dia civil de Brasília, não o de UTC', () => {
    expect(diaCivil('2026-12-01T00:30:00Z')).toBe('2026-11-30');
    expect(diaCivil('2026-12-01T10:00:00Z')).toBe('2026-12-01');
    expect(diaCivil(null)).toBe('');
  });

  it('acha documento pelo nome com acento ignorado', () => {
    expect(filtrarEnvelopes(lista, { ...FILTROS_ENVELOPE_PADRAO, busca: 'joao' }, AGORA)).toHaveLength(1);
    expect(filtrarEnvelopes(lista, { ...FILTROS_ENVELOPE_PADRAO, busca: 'DISTRATO' }, AGORA)).toHaveLength(1);
    expect(filtrarEnvelopes(lista, { ...FILTROS_ENVELOPE_PADRAO, busca: 'inexistente' }, AGORA)).toHaveLength(0);
  });

  it('filtra por situação e por tipo', () => {
    expect(filtrarEnvelopes(lista, { ...FILTROS_ENVELOPE_PADRAO, status: 'concluido' }, AGORA)).toHaveLength(1);
    expect(filtrarEnvelopes(lista, { ...FILTROS_ENVELOPE_PADRAO, tipo: 'folha_ponto' }, AGORA)).toHaveLength(1);
    expect(
      filtrarEnvelopes(lista, { ...FILTROS_ENVELOPE_PADRAO, status: 'concluido', tipo: 'folha_ponto' }, AGORA),
    ).toHaveLength(0);
  });

  it('"hoje" exclui o que foi criado ontem em Brasília', () => {
    const f = { ...FILTROS_ENVELOPE_PADRAO, periodo: 'hoje' as const };
    const hoje = filtrarEnvelopes(lista, f, AGORA);
    expect(hoje.map((x) => x.titulo)).toEqual(['Contrato de residente', 'Distrato de contrato', 'Folha de ponto 11/2026']);
    expect(hoje.some((x) => x.titulo === 'Advertência')).toBe(false);
  });

  it('"últimos 7 dias" inclui o 6º dia anterior e exclui o 7º', () => {
    const f = { ...FILTROS_ENVELOPE_PADRAO, periodo: '7' as const };
    expect(estaNoPeriodo('2026-11-25T12:00:00Z', f, AGORA)).toBe(true);
    expect(estaNoPeriodo('2026-11-24T12:00:00Z', f, AGORA)).toBe(false);
    expect(limitesPeriodo(f, AGORA)).toEqual({ inicio: '2026-11-25', fim: '2026-12-01' });
  });

  it('intervalo personalizado é inclusivo nas duas pontas', () => {
    const f = { ...FILTROS_ENVELOPE_PADRAO, periodo: 'personalizado' as const, de: '2026-11-30', ate: '2026-11-30' };
    const r = filtrarEnvelopes(lista, f, AGORA);
    expect(r.map((x) => x.titulo)).toEqual(['Advertência']);
    expect(limitesPeriodo({ ...f, de: '', ate: '' }, AGORA)).toEqual({ inicio: null, fim: null });
  });

  it('resume por situação na ordem canônica', () => {
    expect(resumoPorStatus(lista)).toEqual([
      { status: 'aguardando', total: 1 },
      { status: 'parcial', total: 1 },
      { status: 'concluido', total: 1 },
      { status: 'recusado', total: 1 },
    ]);
  });

  it('lista tipos e reconhece filtro ativo', () => {
    expect(tiposDisponiveis(lista)).toEqual(['advertencia', 'contrato_residente', 'distrato_residente', 'folha_ponto']);
    expect(filtrosAtivos(FILTROS_ENVELOPE_PADRAO)).toBe(false);
    expect(filtrosAtivos({ ...FILTROS_ENVELOPE_PADRAO, status: 'concluido' })).toBe(true);
    expect(filtrosAtivos({ ...FILTROS_ENVELOPE_PADRAO, busca: '  a  ' })).toBe(true);
  });

  it('soma dias civis sem deriva de fuso', () => {
    expect(somarDiasCivis('2026-12-01', -6)).toBe('2026-11-25');
    expect(somarDiasCivis('2026-12-01', 0)).toBe('2026-12-01');
  });
});
