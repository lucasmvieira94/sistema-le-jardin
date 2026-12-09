import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn() } }));
import { supabase } from '@/integrations/supabase/client';
import { carregarIdentificacaoPortal } from '../portalIdentificacao';

const db = new PGlite();
const employee = '00000000-0000-0000-0000-000000000001';
const other = '00000000-0000-0000-0000-000000000002';
beforeAll(async () => {
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE TABLE funcionarios (id uuid, ativo boolean, biometria_facial jsonb, exigir_biometria boolean, tenant_id uuid);
    CREATE FUNCTION public.portal_funcionario_atual() RETURNS uuid LANGUAGE sql AS $$
      SELECT nullif(current_setting('test.employee', true), '')::uuid $$;
    INSERT INTO funcionarios VALUES ('${employee}',true,'[0.1,0.2]',true,'${other}');`);
  await db.exec(readFileSync('supabase/migrations/20261209042611_65af3080-010b-4e96-b164-7d8ef7e04ff7.sql','utf8'));
});
afterAll(async () => db.close());
describe.sequential('identificação do portal PIN', () => {
  it('recusa identificação sem passe válido', async () => {
    await db.query("SELECT set_config('test.employee', '', false)");
    await expect(db.query('SELECT portal_identificacao_funcionario($1)',[employee])).rejects.toMatchObject({code:'42501'});
  });
  it('recusa consulta de outra funcionária', async () => {
    await db.query("SELECT set_config('test.employee', $1, false)",[employee]);
    await expect(db.query('SELECT portal_identificacao_funcionario($1)',[other])).rejects.toMatchObject({code:'42501'});
  });
  it('anon com passe consulta a própria biometria sem acesso à tabela', async () => {
    await db.exec('SET ROLE anon');
    try {
      await expect(db.query('SELECT * FROM funcionarios')).rejects.toMatchObject({code:'42501'});
      const result = await db.query<{identity: unknown}>('SELECT portal_identificacao_funcionario($1) AS identity',[employee]);
      expect(result.rows[0].identity).toEqual({biometria_facial:[0.1,0.2],exigir_biometria:true,tenant_id:other});
    } finally { await db.exec('RESET ROLE'); }
  });
  it('recusa funcionária desligada mesmo com identidade de sessão', async () => {
    await db.exec('UPDATE funcionarios SET ativo=false');
    await expect(db.query('SELECT portal_identificacao_funcionario($1)',[employee])).rejects.toMatchObject({code:'42501'});
  });
  it('cliente consulta a RPC protegida e preserva exigência facial', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({data:{biometria_facial:[0.1,0.2],exigir_biometria:true,tenant_id:other},error:null} as never);
    expect(await carregarIdentificacaoPortal(employee)).toEqual({biometriaFacial:[0.1,0.2],exigirBiometria:true,tenantId:other});
    expect(supabase.rpc).toHaveBeenCalledWith('portal_identificacao_funcionario',{p_funcionario_id:employee});
  });
  it('cliente não converte acesso negado em ausência de biometria', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({data:null,error:{code:'42501'}} as never);
    await expect(carregarIdentificacaoPortal(employee)).rejects.toMatchObject({code:'42501'});
  });
});