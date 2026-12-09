import { describe, expect, it } from 'vitest';
import { frentesDoColaborador, pausasDoRegistro, registroDaJornada, sugerirPonto, type RegistroPontoDia, type EscalaPontoDia } from '../pontoInteligente';

const dia = '2026-12-07';
const escala: EscalaPontoDia = { data: dia, entrada: '07:00:00', saida: '19:00:00', deve_trabalhar: true };
const aberto: RegistroPontoDia = { data: dia, entrada: '07:01:00', saida: null };
const hora = (h: string, d = dia) => new Date(`${d}T${h}:00-03:00`);
describe('Ponto inteligente', () => {
  it('abre entrada a partir de 30 minutos antes, nunca antes da margem', () => {
    expect(sugerirPonto(hora('06:29'), [escala], []).abrirAutomaticamente).toBe(false);
    expect(sugerirPonto(hora('06:30'), [escala], []).acao).toBe('entrada');
  });
  it('orienta entrada atrasada ainda durante o expediente, mas não depois dele', () => {
    expect(sugerirPonto(hora('08:00'), [escala], []).acao).toBe('entrada');
    expect(sugerirPonto(hora('20:00'), [escala], []).acao).toBeNull();
  });
  it('não direciona para entrada em folga ou sem escala', () => {
    expect(sugerirPonto(hora('07:00'), [{ ...escala, deve_trabalhar: false }], []).abrirAutomaticamente).toBe(false);
    expect(sugerirPonto(hora('07:00'), [], []).abrirAutomaticamente).toBe(false);
  });
  it('prioriza início do intervalo com entrada registrada durante o dia', () => {
    expect(sugerirPonto(hora('12:00'), [escala], [aberto]).acao).toBe('pausa_inicio');
  });
  it('abre saída nos 30 minutos anteriores e também depois do horário', () => {
    expect(sugerirPonto(hora('18:29'), [escala], [aberto]).acao).toBe('pausa_inicio');
    expect(sugerirPonto(hora('18:30'), [escala], [aberto]).acao).toBe('saida');
    expect(sugerirPonto(hora('20:00'), [escala], [aberto]).acao).toBe('saida');
  });
  it('intervalo aberto tem prioridade sobre a saída', () => {
    expect(sugerirPonto(hora('18:40'), [escala], [{ ...aberto, intervalos_pausas: [{ inicio: '18:20' }] }]).acao).toBe('pausa_fim');
  });
  it('intervalo pré-assinalado: pausa manual disponível, sem abrir sozinha', () => {
    expect(sugerirPonto(hora('12:00'), [escala], [aberto], true).abrirAutomaticamente).toBe(false);
    expect(sugerirPonto(hora('18:30'), [escala], [aberto], true).acao).toBe('saida');
  });
  it('não redireciona novamente depois da saída', () => {
    expect(sugerirPonto(hora('19:10'), [escala], [{ ...aberto, saida: '19:00' }]).abrirAutomaticamente).toBe(false);
  });
  it('usa escala da noite anterior, não a nova escala do dia', () => {
    const noite = { ...escala, entrada: '19:00:00', saida: '07:00:00' };
    expect(sugerirPonto(hora('06:30', '2026-12-08'), [noite, { ...escala, data: '2026-12-08', deve_trabalhar: false }], [aberto]).acao).toBe('saida');
    expect(sugerirPonto(hora('02:00', '2026-12-08'), [noite], [aberto]).acao).toBe('pausa_inicio');
  });
  it('prioriza jornada aberta de ontem mesmo com linha vazia de hoje', () => {
    expect(registroDaJornada([aberto, { ...aberto, data: '2026-12-08', entrada: null }], '2026-12-08')).toEqual(aberto);
  });
  it('reconhece pausa legada e pausas múltiplas', () => {
    expect(pausasDoRegistro({ ...aberto, intervalo_inicio: '12:00' })).toEqual([{ inicio: '12:00', fim: undefined }]);
    expect(pausasDoRegistro({ ...aberto, intervalos_pausas: JSON.stringify([{ inicio: '12:00', fim: '12:30' }, { inicio: '14:00' }]) })).toHaveLength(2);
  });
  it('apoio só recebe ponto, cuidado/supervisão seguem módulos sem conceder RH administrativo', () => {
    expect(frentesDoColaborador(['ponto','documentos'], true)).toEqual({ ponto: true, cuidados: false, supervisao: false });
    expect(frentesDoColaborador(['ponto','portal_cuidados','supervisor'], false)).toEqual({ ponto: false, cuidados: true, supervisao: true });
    expect(frentesDoColaborador(['supervisor'], true).cuidados).toBe(false);
  });
});
import { exigeJustificativaSaida, minutosAposFimEscala } from '@/utils/pontoInteligente';
describe('justificativa de saída tardia', () => {
  const noite = { data: '2026-12-08', entrada: '19:00:00', saida: '07:00:00', deve_trabalhar: true };
  const t = (iso: string) => new Date(`${iso}-03:00`);
  it('não pede justificativa até 2h após o fim, mesmo virando o dia', () => {
    expect(exigeJustificativaSaida(noite, t('2026-12-09T09:00:00'))).toBe(false);
  });
  it('pede justificativa com mais de 2h após o fim da escala', () => {
    expect(minutosAposFimEscala(noite, t('2026-12-09T09:01:00'))).toBe(121);
    expect(exigeJustificativaSaida(noite, t('2026-12-09T09:01:00'))).toBe(true);
  });
  it('sem escala do dia, não pede justificativa', () => {
    expect(exigeJustificativaSaida(null, t('2026-12-09T23:00:00'))).toBe(false);
  });
});

describe('intervalo pré-assinalado', () => {
  it('permite iniciar intervalo manual mesmo com intervalo na escala', () => {
    const esc = { data: '2026-12-08', entrada: '07:00:00', saida: '19:00:00', deve_trabalhar: true };
    const r = { data: '2026-12-08', entrada: '07:00:00', saida: null };
    expect(sugerirPonto(new Date('2026-12-08T12:00:00-03:00'), [esc], [r], true).acao).toBe('pausa_inicio');
  });
});
