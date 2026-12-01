/**
 * Regras puras dos filtros da Central de Assinaturas Eletrônicas.
 *
 * Datas são sempre dias civis em horário de Brasília (America/Sao_Paulo),
 * no formato YYYY-MM-DD, para que "hoje" e "últimos 7 dias" signifiquem o
 * mesmo dia que o gestor vê na tela — sem deriva de fuso.
 */
import type { Envelope } from '@/hooks/useAssinaturas';

const FUSO = 'America/Sao_Paulo';

export type PeriodoAssinatura = 'todos' | 'hoje' | '7' | '30' | 'mes' | 'personalizado';

export interface FiltrosEnvelope {
  /** Texto livre: título do documento ou nome de um signatário. */
  busca: string;
  /** 'todos' ou o status do envelope (aguardando, parcial, concluido...). */
  status: string;
  /** 'todos' ou o tipo de documento (contrato_residente, distrato_residente...). */
  tipo: string;
  periodo: PeriodoAssinatura;
  /** Dia civil inicial (YYYY-MM-DD). Vale apenas quando periodo = 'personalizado'. */
  de: string;
  /** Dia civil final (YYYY-MM-DD). Vale apenas quando periodo = 'personalizado'. */
  ate: string;
}

export const FILTROS_ENVELOPE_PADRAO: FiltrosEnvelope = {
  busca: '',
  status: 'todos',
  tipo: 'todos',
  periodo: 'todos',
  de: '',
  ate: '',
};

export const PERIODO_LABEL: Record<PeriodoAssinatura, string> = {
  todos: 'Todo o período',
  hoje: 'Hoje',
  '7': 'Últimos 7 dias',
  '30': 'Últimos 30 dias',
  mes: 'Este mês',
  personalizado: 'Intervalo personalizado',
};

/** Ordem canônica das situações; statuses fora dela entram no fim da lista. */
export const ORDEM_STATUS = [
  'rascunho',
  'aguardando',
  'parcial',
  'concluido',
  'recusado',
  'cancelado',
  'expirado',
];

const normalizar = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/** Dia civil YYYY-MM-DD de um timestamp ISO, em horário de Brasília. */
export function diaCivil(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-CA', { timeZone: FUSO });
}

/** Hoje civil (YYYY-MM-DD) em horário de Brasília. */
export function hojeCivil(agora = new Date()): string {
  return agora.toLocaleDateString('en-CA', { timeZone: FUSO });
}

/** Soma dias a um dia civil, sem deriva de fuso. */
export function somarDiasCivis(dia: string, dias: number): string {
  const [y, m, d] = dia.split('-').map(Number);
  if (!y || !m || !d) return dia;
  return new Date(Date.UTC(y, m - 1, d) + dias * 864e5).toISOString().slice(0, 10);
}

/** Limites inclusivos (dias civis) do período escolhido; null = sem limite. */
export function limitesPeriodo(
  f: Pick<FiltrosEnvelope, 'periodo' | 'de' | 'ate'>,
  agora = new Date(),
): { inicio: string | null; fim: string | null } {
  const hoje = hojeCivil(agora);
  switch (f.periodo) {
    case 'hoje':
      return { inicio: hoje, fim: hoje };
    case '7':
      return { inicio: somarDiasCivis(hoje, -6), fim: hoje };
    case '30':
      return { inicio: somarDiasCivis(hoje, -29), fim: hoje };
    case 'mes':
      return { inicio: `${hoje.slice(0, 7)}-01`, fim: hoje };
    case 'personalizado':
      return { inicio: f.de || null, fim: f.ate || null };
    default:
      return { inicio: null, fim: null };
  }
}

/** O documento pertence ao período? Compara pelo dia civil de criação. */
export function estaNoPeriodo(
  iso: string | null | undefined,
  f: Pick<FiltrosEnvelope, 'periodo' | 'de' | 'ate'>,
  agora = new Date(),
): boolean {
  const { inicio, fim } = limitesPeriodo(f, agora);
  if (!inicio && !fim) return true;
  const dia = diaCivil(iso);
  if (!dia) return false;
  if (inicio && dia < inicio) return false;
  if (fim && dia > fim) return false;
  return true;
}

/** Aplica busca, situação, tipo e período à lista de envelopes. */
export function filtrarEnvelopes(
  envelopes: Envelope[],
  f: FiltrosEnvelope,
  agora = new Date(),
): Envelope[] {
  const termo = normalizar(f.busca);
  const { inicio, fim } = limitesPeriodo(f, agora);
  return envelopes.filter((e) => {
    if (f.status !== 'todos' && e.status !== f.status) return false;
    if (f.tipo !== 'todos' && e.tipo !== f.tipo) return false;
    if (inicio || fim) {
      const dia = diaCivil(e.created_at);
      if (!dia) return false;
      if (inicio && dia < inicio) return false;
      if (fim && dia > fim) return false;
    }
    if (termo) {
      const alvo = [e.titulo, ...(e.assinatura_signatarios ?? []).map((s) => s.nome)]
        .map(normalizar)
        .join(' ');
      if (!alvo.includes(termo)) return false;
    }
    return true;
  });
}

export interface ResumoStatus {
  status: string;
  total: number;
}

/** Contagem por situação, na ordem canônica, só com as situações existentes. */
export function resumoPorStatus(envelopes: Envelope[]): ResumoStatus[] {
  const contagem = new Map<string, number>();
  for (const e of envelopes) contagem.set(e.status, (contagem.get(e.status) ?? 0) + 1);
  const conhecidos = ORDEM_STATUS.filter((s) => contagem.has(s)).map((s) => ({
    status: s,
    total: contagem.get(s)!,
  }));
  const demais = [...contagem.keys()].filter((s) => !ORDEM_STATUS.includes(s)).sort();
  return [...conhecidos, ...demais.map((s) => ({ status: s, total: contagem.get(s)! }))];
}

/** Tipos de documento presentes na lista, em ordem alfabética. */
export function tiposDisponiveis(envelopes: Envelope[]): string[] {
  return [...new Set(envelopes.map((e) => e.tipo))].sort();
}

/** Algum filtro diferente do padrão está aplicado? */
export function filtrosAtivos(f: FiltrosEnvelope): boolean {
  return (
    f.status !== 'todos' ||
    f.tipo !== 'todos' ||
    f.periodo !== 'todos' ||
    normalizar(f.busca) !== ''
  );
}
