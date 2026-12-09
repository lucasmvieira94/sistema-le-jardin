import { formatInTimeZone } from 'date-fns-tz';

export const MARGEM_PONTO_MINUTOS = 30;
export type AcaoPonto = 'entrada' | 'pausa_inicio' | 'pausa_fim' | 'saida';
export interface PausaPonto { inicio: string; fim?: string | null }
export interface RegistroPontoDia {
  id?: string; data: string; entrada: string | null; saida: string | null;
  intervalo_inicio?: string | null; intervalo_fim?: string | null; intervalos_pausas?: unknown;
}
export interface EscalaPontoDia {
  data: string; entrada: string | null; saida: string | null; deve_trabalhar: boolean;
}

/** Preferir jornada em aberto, inclusive a noite anterior, à linha vazia de hoje. */
export function registroDaJornada(registros: RegistroPontoDia[], hoje: string) {
  return [...registros].filter(r => r.data <= hoje).sort((a,b) => b.data.localeCompare(a.data))
    .find(r => r.entrada && !r.saida) ?? registros.find(r => r.data === hoje) ?? null;
}

export function pausasDoRegistro(registro: RegistroPontoDia | null): PausaPonto[] {
  if (!registro) return [];
  let raw = registro.intervalos_pausas;
  if (typeof raw === 'string') { try { raw = JSON.parse(raw); } catch { raw = []; } }
  const pausas = Array.isArray(raw) ? raw.filter(p => p && typeof p.inicio === 'string') as PausaPonto[] : [];
  // Registros antigos usam somente os campos da primeira pausa.
  return pausas.length ? pausas : registro.intervalo_inicio
    ? [{ inicio: registro.intervalo_inicio, fim: registro.intervalo_fim }] : [];
}

export function horariosDaJornada(escala: EscalaPontoDia | null | undefined) {
  if (!escala?.entrada || !escala.saida || !escala.deve_trabalhar) return null;
  const inicio = new Date(`${escala.data}T${escala.entrada.slice(0,8)}-03:00`).getTime();
  let fim = new Date(`${escala.data}T${escala.saida.slice(0,8)}-03:00`).getTime();
  if (!Number.isFinite(inicio) || !Number.isFinite(fim)) return null;
  if (fim <= inicio) fim += 86400000;
  return { inicio, fim };
}

/** Saídas acima deste limite após o fim da escala exigem justificativa. */
export const LIMITE_SAIDA_SEM_JUSTIFICATIVA_MIN = 120;

/** Minutos da saída após o fim previsto da escala (considera jornada que vira o dia). */
export function minutosAposFimEscala(escala: EscalaPontoDia | null | undefined, saida: Date): number {
  const h = horariosDaJornada(escala);
  if (!h) return 0;
  return Math.max(0, Math.floor((saida.getTime() - h.fim) / 60000));
}

export function exigeJustificativaSaida(escala: EscalaPontoDia | null | undefined, saida: Date) {
  return minutosAposFimEscala(escala, saida) > LIMITE_SAIDA_SEM_JUSTIFICATIVA_MIN;
}

/** Sugestão apenas: não autoriza, grava ou altera a tolerância de atraso. */
export function sugerirPonto(agora: Date, escalas: EscalaPontoDia[], registros: RegistroPontoDia[], preAssinalado = false) {
  const hoje = formatInTimeZone(agora, 'America/Sao_Paulo', 'yyyy-MM-dd');
  const registro = registroDaJornada(registros, hoje);
  const escala = escalas.find(e => e.data === (registro?.entrada && !registro.saida ? registro.data : hoje)) ?? null;
  const horarios = horariosDaJornada(escala);
  const margem = MARGEM_PONTO_MINUTOS * 60000;
  const tempo = agora.getTime();
  let acao: AcaoPonto | null = null;
  let abrirAutomaticamente = false;
  let motivo = 'Escolha o que deseja fazer.';
  if (registro?.saida) motivo = 'Sua jornada já foi encerrada.';
  else if (registro?.entrada) {
    if (pausasDoRegistro(registro).some(p => !p.fim)) {
      acao = 'pausa_fim'; abrirAutomaticamente = true; motivo = 'Você está no intervalo. Ao voltar, registre seu retorno.';
    } else if (horarios && tempo >= horarios.fim - margem) {
      acao = 'saida'; abrirAutomaticamente = true; motivo = 'Está próximo do fim do expediente. Registre a saída quando terminar.';
    } else {
      // O intervalo da escala é só o padrão: o registro manual sempre é permitido.
      acao = 'pausa_inicio'; abrirAutomaticamente = !preAssinalado;
      motivo = preAssinalado && !pausasDoRegistro(registro).length
        ? 'Você está trabalhando. Se não registrar intervalo hoje, vale o intervalo da sua escala.'
        : 'Sua entrada já foi registrada. Se for descansar, inicie o intervalo.';
    }
  } else if (horarios && tempo >= horarios.inicio - margem && tempo < horarios.fim) {
    acao = 'entrada'; abrirAutomaticamente = true; motivo = 'Hoje é dia de trabalho. Registre a entrada ao começar.';
  } else if (escala && !escala.deve_trabalhar) motivo = 'Hoje não há trabalho previsto na sua escala.';
  return { acao, abrirAutomaticamente, motivo, registro, escala };
}

export function frentesDoColaborador(modulos: string[], registraPonto: boolean) {
  return {
    ponto: registraPonto && modulos.includes('ponto'),
    cuidados: modulos.includes('portal_cuidados'),
    supervisao: modulos.includes('portal_cuidados') && modulos.includes('supervisor'),
  };
}