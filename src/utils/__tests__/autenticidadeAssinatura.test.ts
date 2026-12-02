import { describe, it, expect, vi } from 'vitest';

const invoke = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: (...a: unknown[]) => invoke(...a) } } }));
import { obterAutenticidadeAssinatura } from '../autenticidadeAssinatura';

describe('obterAutenticidadeAssinatura', () => {
  it('não apaga os signatários do envelope quando o servidor não devolve lista', async () => {
    invoke.mockResolvedValueOnce({ data: { codigo_verificador: '10000041', local_padrao: 'Aracaju / SE' }, error: null });
    const aut = await obterAutenticidadeAssinatura({ origem: 'envelope', referencia_id: 'x', hash: 'ab' });
    const doc = { signatarios: [{ nome: 'Gestor', status: 'assinado' }], ...aut };
    expect('signatarios' in aut).toBe(false);
    expect(doc.signatarios).toHaveLength(1);
  });
  it('usa a lista do servidor quando ela existe (documentos internos)', async () => {
    invoke.mockResolvedValueOnce({ data: { codigo_verificador: '10000001', signatarios: [{ nome: 'Ana' }] }, error: null });
    const aut = await obterAutenticidadeAssinatura({ origem: 'interno', referencia_id: 'x', hash: 'ab', hash_assinatura: 'c' });
    expect(aut.signatarios).toEqual([{ nome: 'Ana' }]);
  });
});
