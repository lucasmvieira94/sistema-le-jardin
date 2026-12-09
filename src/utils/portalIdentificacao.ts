import { supabase } from '@/integrations/supabase/client';

/** Consulta exclusivamente a própria identidade pelo passe PIN, nunca o cadastro completo. */
export async function carregarIdentificacaoPortal(funcionarioId: string) {
  const { data, error } = await supabase.rpc('portal_identificacao_funcionario', {
    p_funcionario_id: funcionarioId,
  });
  if (error) throw error;
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Não foi possível confirmar sua identificação. Digite seu código novamente.');
  }
  const biometria = data.biometria_facial;
  return {
    biometriaFacial: Array.isArray(biometria) && biometria.length > 0 && biometria.every(v => typeof v === 'number')
      ? biometria as number[] : null,
    exigirBiometria: data.exigir_biometria !== false,
    tenantId: typeof data.tenant_id === 'string' ? data.tenant_id : null,
  };
}