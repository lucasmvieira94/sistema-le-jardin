import { describe, expect, it } from 'vitest';
import { CHECKLIST_TRANSFERENCIA, podeEncerrar, pendenciasAssinatura, SINAIS_VAZIO, validarSinais, encerrado, paraIsoBrasilia } from '../incidentesSaude';
describe('regras de intercorrências de saúde', () => {
 it('exige cuidadora e enfermagem ou RT para encerrar', () => {
  expect(podeEncerrar([])).toBe(false);
  expect(podeEncerrar(['CUIDADORA_TESTEMUNHA'])).toBe(false);
  expect(podeEncerrar(['TECNICA_ENFERMAGEM_RESP','RESPONSAVEL_TECNICA'])).toBe(false);
  expect(podeEncerrar(['CUIDADORA_TESTEMUNHA','TECNICA_ENFERMAGEM_RESP'])).toBe(true);
  expect(podeEncerrar(['CUIDADORA_TESTEMUNHA','RESPONSAVEL_TECNICA'])).toBe(true);
  expect(pendenciasAssinatura(['CUIDADORA_TESTEMUNHA'])).toEqual(['Técnica de Enfermagem Responsável ou Responsável Técnica']);
 });
 it('encerrado e transferido são imutáveis, aberto/pendente não são encerrados', () => {
  expect(encerrado('CLOSED')).toBe(true); expect(encerrado('TRANSFERRED')).toBe(true);
  expect(encerrado('OPEN')).toBe(false); expect(encerrado('PENDING_SIGNATURES')).toBe(false);
 });
 it('checklist contém os cinco documentos exigidos', () => {
  expect(CHECKLIST_TRANSFERENCIA.map(i=>i.rotulo)).toEqual(['RG/CPF','Cartão SUS/Convênio','Lista de medicações em uso','Relatório de alergias','Cópia do registro']);
 });
 it('aferição vazia é recusada', () => { expect(validarSinais(SINAIS_VAZIO)).toEqual({erro:'Informe ao menos um sinal vital'}); });
 it('aceita PA com barra, temperatura com vírgula e uma aferição parcial', () => {
  expect(validarSinais({...SINAIS_VAZIO,pa:'120/80',temp:'36,5'})).toMatchObject({valores:{p_blood_pressure:'120x80',p_temperature:36.5,p_hgt:null}});
 });
 it('não aceita saturação superior a 100% nem frequência fracionária', () => {
  expect(validarSinais({...SINAIS_VAZIO,spo2:'101'})).toHaveProperty('erro');
  expect(validarSinais({...SINAIS_VAZIO,fc:'80.5'})).toHaveProperty('erro');
 });
 it('horário digitado pertence a Brasília, não ao fuso do aparelho', () => {
  expect(paraIsoBrasilia('2026-12-20T14:44')).toBe('2026-12-20T14:44:00-03:00');
  expect(paraIsoBrasilia('')).toBeNull();
 });
});
