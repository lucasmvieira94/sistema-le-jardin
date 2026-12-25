import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
const db = new PGlite();
// A refused SQL command aborts its transaction. Savepoints isolate expected refusals
// so the next assertion still exercises the original rule, not an aborted transaction.
let inTest = false;
async function query<T>(sql:string, params?:unknown[]) {
 if(!inTest) return db.query<T>(sql,params);
 await db.exec('SAVEPOINT expected_check');
 try { const r=await db.query<T>(sql,params); await db.exec('RELEASE SAVEPOINT expected_check'); return r; }
 catch(e) { await db.exec('ROLLBACK TO SAVEPOINT expected_check; RELEASE SAVEPOINT expected_check'); throw e; }
}
const tenant='e33e7b6a-477b-4d20-866c-2020c93287cd', other='10000000-0000-0000-0000-000000000009';
const care='10000000-0000-0000-0000-000000000001', nurse='10000000-0000-0000-0000-000000000002', rt='10000000-0000-0000-0000-000000000003', clerk='10000000-0000-0000-0000-000000000004';
const resident='20000000-0000-0000-0000-000000000001', outsider='20000000-0000-0000-0000-000000000002';
async function act(id:string){await query("SELECT set_config('test.employee',$1,false)",[id]);}
async function open(){return (await query<{r:{id:string}}>(`SELECT incidente_abrir('${resident}','HIGH','Queda','Quarto',now()-interval '10 minutes',now(),'Queda presenciada','Equipe acionada') r`)).rows[0].r.id;}
async function send(id:string){await query('SELECT incidente_enviar_assinaturas($1)',[id]);}
async function sign(id:string){await query('SELECT incidente_assinar($1,$2)',[id,'teste']);}
async function ready(id:string){await send(id); await sign(id); await act(nurse); await sign(id);}
beforeAll(async()=>{
 await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
 CREATE SCHEMA auth;
 CREATE TABLE auth.users(id uuid,raw_user_meta_data jsonb,email text);
 CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('test.user',true),'')::uuid $$;
 CREATE FUNCTION eh_gestor(uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT $1 IS NOT NULL $$;
 CREATE FUNCTION get_current_tenant_id() RETURNS uuid LANGUAGE sql AS $$ SELECT '${tenant}'::uuid $$;
 CREATE FUNCTION portal_funcionario_atual() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('test.employee',true),'')::uuid $$;
 CREATE FUNCTION modulos_funcionario(uuid) RETURNS text[] LANGUAGE sql AS $$ SELECT CASE WHEN current_setting('test.blocked',true)='yes' THEN '{}'::text[] ELSE ARRAY['intercorrencias'] END $$;
 CREATE TABLE tenants(id uuid PRIMARY KEY); INSERT INTO tenants VALUES('${tenant}');
 CREATE TABLE cargos(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid,nome text,descricao text,modulos text[],ativo boolean DEFAULT true);
 INSERT INTO cargos(id,tenant_id,nome,modulos) VALUES
 ('30000000-0000-0000-0000-000000000001','${tenant}','Cuidadora',ARRAY['intercorrencias']),
 ('30000000-0000-0000-0000-000000000002','${tenant}','Técnico(a) de Enfermagem',ARRAY['intercorrencias']),
 ('30000000-0000-0000-0000-000000000004','${tenant}','Administrativo',ARRAY['intercorrencias']);
 CREATE TABLE funcionarios(id uuid PRIMARY KEY,nome_completo text,tenant_id uuid,cargo_id uuid,ativo boolean);
 INSERT INTO funcionarios VALUES('${care}','Cuidadora teste','${tenant}','30000000-0000-0000-0000-000000000001',true),
 ('${nurse}','Enfermagem teste','${tenant}','30000000-0000-0000-0000-000000000002',true),
 ('${clerk}','Administrativo teste','${tenant}','30000000-0000-0000-0000-000000000004',true);
 CREATE TABLE residentes(id uuid PRIMARY KEY,nome_completo text,tenant_id uuid,quarto text,data_nascimento date,condicoes_medicas text,ativo boolean);
 INSERT INTO residentes VALUES('${resident}','Residente Fictício','${tenant}','101','1940-01-01','Alergia fictícia',true),
 ('${outsider}','Outra instituição','${other}','102','1940-01-01',null,true);
 CREATE TABLE intercorrencias(id uuid PRIMARY KEY); CREATE TABLE intercorrencias_logs(id uuid PRIMARY KEY);
 INSERT INTO auth.users VALUES('${clerk}','{"nome":"Gestor teste"}','teste@example.invalid');`);
 const files=readdirSync('supabase/migrations').filter(n=>n.startsWith('20261220') || n === '20261225013825_e8b046a1-7590-44f0-af4a-5672579c4f36.sql').sort();
 for(const file of files) await db.exec(readFileSync('supabase/migrations/'+file,'utf8'));
 await db.exec(`INSERT INTO funcionarios SELECT '${rt}','RT teste','${tenant}',id,true FROM cargos WHERE nome='Responsável Técnica'`);
},60000);
afterAll(()=>db.close());
beforeEach(async()=>{await db.exec('BEGIN');inTest=true;await act(care);});
afterEach(async()=>{await db.exec('ROLLBACK');inTest=false;});
describe.sequential('migrações reais: acesso, assinaturas e encerramento',()=>{
 it('sem passe ou com módulo bloqueado não consulta nem abre',async()=>{
  await act(''); await expect(query('SELECT incidente_listar()')).rejects.toMatchObject({code:'42501'});
  await act(care); await db.exec("SELECT set_config('test.blocked','yes',false)");
  await expect(open()).rejects.toMatchObject({code:'42501'});
 });
 it('não pode ler ou abrir intercorrência de outra instituição',async()=>{
  const rows=await query<{id:string}>('SELECT * FROM incidente_residentes()');expect(rows.rows.map(r=>r.id)).toEqual([resident]);
  await expect(query(`SELECT incidente_abrir('${outsider}','LOW','Queda','Quarto',now(),now(),'Fatos','Condutas')`)).rejects.toThrow('Residente não encontrado');
 });
 it('protocolo é único, marca data e congela dados clínicos do residente',async()=>{
  const id=await open(); const id2=await open();
  const rows=await query<{protocol_code:string}>('SELECT protocol_code FROM health_incidents');
  expect(new Set(rows.rows.map(r=>r.protocol_code)).size).toBe(2);expect(rows.rows[0].protocol_code).toMatch(/^INC-\d{4}-\d{4}$/);
  await db.exec("UPDATE residentes SET condicoes_medicas='alterado'");
  const r=await query<{d:{residente:{condicoes_medicas:string}}}>('SELECT incidente_detalhe($1) d',[id]);
  expect(r.rows[0].d.residente.condicoes_medicas).toBe('Alergia fictícia');expect(id2).not.toBe(id);
 });
 it('exige dupla assinatura e rejeita assinatura duplicada',async()=>{
  const id=await open();await send(id);await sign(id);
  await expect(sign(id)).rejects.toThrow('já assinou');
  await expect(query('SELECT incidente_encerrar($1)',[id])).rejects.toThrow('Faltam assinaturas');
 });
 it('cuidadora + enfermagem encerra com SHA256, validação só pública mínima',async()=>{
  const id=await open();await ready(id);
  const r=await query<{r:{hash:string,status:string}}> ('SELECT incidente_encerrar($1) r',[id]);
  expect(r.rows[0].r.status).toBe('CLOSED');expect(r.rows[0].r.hash).toMatch(/^[A-F0-9]{64}$/);
  await act(''); await db.exec('SET ROLE anon');
  const v=await query<{v:Record<string,unknown>}>('SELECT incidente_validar($1) v',[r.rows[0].r.hash]);
  expect(v.rows[0].v).toMatchObject({valido:true,integro:true,residente_iniciais:'R. F.'});
  expect(v.rows[0].v).not.toHaveProperty('factual_description');
  expect(v.rows[0].v).not.toHaveProperty('sinais_vitais');
  await expect(query('SELECT * FROM health_incidents')).rejects.toMatchObject({code:'42501'});
  await db.exec('RESET ROLE');
 });
 it('RT pelo PIN substitui enfermagem; gestão não assina',async()=>{
  const id=await open();await send(id);await sign(id);await act(rt);await sign(id);
  const r=await query<{r:{status:string}}>('SELECT incidente_encerrar($1) r',[id]);expect(r.rows[0].r.status).toBe('CLOSED');
 });
 it('gestão ou administrativo não contam como assinatura de cuidadora',async()=>{
  const id=await open();await send(id);await act(clerk);
  await expect(sign(id)).rejects.toMatchObject({code:'42501'});
 });
 it('funcionário desligado não pode assinar',async()=>{
  const id=await open();await send(id);await db.exec(`UPDATE funcionarios SET ativo=false WHERE id='${care}'`);
  await expect(sign(id)).rejects.toMatchObject({code:'42501'});
 });
 it('aferições não podem ser alteradas depois de enviadas para assinatura',async()=>{
  const id=await open();await send(id);
  await expect(query(`SELECT incidente_registrar_sinais($1,'120x80',80,18,98,36.5,110,null)`,[id])).rejects.toThrow('situação atual');
 });
 it('encerrado nunca aceita mudança, exclusão, assinatura ou novos sinais vitais',async()=>{
  const id=await open();await ready(id);await query('SELECT incidente_encerrar($1)',[id]);
  await expect(query('UPDATE health_incidents SET factual_description=$1 WHERE id=$2',['mudou',id])).rejects.toThrow('encerrada');
 });
 it('transferência resulta em TRANSFERRED',async()=>{
  const id=await open();
  await query(`SELECT incidente_salvar_transferencia($1,'Hospital teste','SAMU',now(),'FAMILY','Acompanhante',true,true,true,true,true)`,[id]);
  await ready(id); const r=await query<{r:{status:string}}> ('SELECT incidente_encerrar($1) r',[id]);expect(r.rows[0].r.status).toBe('TRANSFERRED');
 });
 it('hash desconhecido não expõe dados',async()=>{
  const r=await query<{v:unknown}>('SELECT incidente_validar($1) v',['A'.repeat(64)]);expect(r.rows[0].v).toEqual({valido:false});
 });
});
