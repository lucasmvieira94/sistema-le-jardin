import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  effects: [] as Array<() => void>,
  requests: [] as URL[],
  setters: [] as Array<ReturnType<typeof vi.fn>>,
}));

// Exercise the hook's real PostgREST queries without a signed-in account.
vi.mock('react', () => ({
  useState: (value: unknown) => {
    const setter = vi.fn();
    state.setters.push(setter);
    return [value, setter];
  },
  useCallback: (callback: unknown) => callback,
  useEffect: (callback: () => void) => state.effects.push(callback),
}));

vi.mock('@/integrations/supabase/client', async () => {
  const { createClient } = await import('@supabase/supabase-js');
  return {
    supabase: createClient('https://gamificacao.example.test', 'test-anon-key', {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: async (input: RequestInfo | URL) => {
          const url = new URL(String(input));
          state.requests.push(url);
          const rows = url.pathname.endsWith('gamification_rewards')
            ? []
            : [{ id: 'ativo', funcionarios: { nome_completo: 'Ativa' } },
               { id: 'desligado', funcionarios: { nome_completo: 'Desligada' } }];
          const activeOnly = url.searchParams.get('funcionarios.ativo') === 'eq.true'
            && url.searchParams.get('select')?.includes('funcionarios!inner(');
          return new Response(JSON.stringify(activeOnly ? rows.slice(0, 1) : rows), {
            status: 200, headers: { 'Content-Type': 'application/json' },
          });
        },
      },
    }),
  };
});

import { useGamificacaoAdmin } from '../useGamificacao';

describe('gamificação administrativa somente de funcionários ativos', () => {
  beforeEach(() => {
    state.effects.length = 0;
    state.requests.length = 0;
    state.setters.length = 0;
  });

  it('exclui desligados do ranking e dos indicadores sem excluir registros', async () => {
    const hook = useGamificacaoAdmin();
    await hook.refetch();
    const request = state.requests.find(url => url.pathname.endsWith('gamification_profiles'));
    expect(request?.searchParams.get('funcionarios.ativo')).toBe('eq.true');
    expect(request?.searchParams.get('select')).toContain('funcionarios!inner(');
    expect(state.setters[0]).toHaveBeenCalledWith([
      { id: 'ativo', funcionarios: { nome_completo: 'Ativa' } },
    ]);
  });

  it('exclui resgates de desligados e mantém apenas os pendentes dos ativos', async () => {
    const hook = useGamificacaoAdmin();
    await hook.refetch();
    const request = state.requests.find(url => url.pathname.endsWith('gamification_resgates'));
    expect(request?.searchParams.get('funcionarios.ativo')).toBe('eq.true');
    expect(request?.searchParams.get('select')).toContain('funcionarios!inner(');
    expect(request?.searchParams.get('status')).toBe('eq.pendente');
    expect(state.setters[1]).toHaveBeenCalledWith([
      { id: 'ativo', funcionarios: { nome_completo: 'Ativa' } },
    ]);
  });
});