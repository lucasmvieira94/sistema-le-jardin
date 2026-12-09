import { useQuery } from '@tanstack/react-query';
import { formatInTimeZone } from 'date-fns-tz';
import { supabase } from '@/integrations/supabase/client';
import { registroDaJornada, sugerirPonto, type RegistroPontoDia, type EscalaPontoDia } from '@/utils/pontoInteligente';

/** Uma leitura compartilhada pela entrada e tela de ponto, sempre pelo cliente com passe PIN. */
export function usePontoInteligente(funcionarioId: string | null, agora: Date, enabled = true) {
  const hoje = formatInTimeZone(agora, 'America/Sao_Paulo', 'yyyy-MM-dd');
  const ontem = formatInTimeZone(new Date(agora.getTime() - 2 * 86400000), 'America/Sao_Paulo', 'yyyy-MM-dd');
  const query = useQuery({
    queryKey: ['ponto-inteligente', funcionarioId, hoje],
    enabled: !!funcionarioId && enabled,
    staleTime: 0,
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const [pontos, escala] = await Promise.all([
        supabase.from('registros_ponto').select('id,data,entrada,saida,intervalo_inicio,intervalo_fim,intervalos_pausas')
          .eq('funcionario_id', funcionarioId!).gte('data', ontem).lte('data', hoje),
        supabase.rpc('preencher_horarios_por_escala', { p_funcionario_id: funcionarioId!, p_data_inicio: ontem, p_data_fim: hoje }),
      ]);
      if (pontos.error) throw pontos.error;
      if (escala.error) throw escala.error;
      const registros = (pontos.data ?? []) as RegistroPontoDia[];
      const jornada = registroDaJornada(registros, hoje);
      const data = jornada?.entrada && !jornada.saida ? jornada.data : hoje;
      const vigente = await supabase.rpc('escala_vigente_em', { p_funcionario_id: funcionarioId!, p_data: data });
      if (vigente.error) throw vigente.error;
      const escalaId = vigente.data?.[0]?.escala_id;
      let preAssinalado = false;
      let intervaloMinutos: number | null = null;
      if (escalaId != null) {
        const detalhes = await supabase.from('escalas').select('intervalo_pre_assinalado,intervalo_minutos').eq('id', escalaId).single();
        if (detalhes.error) throw detalhes.error;
        preAssinalado = detalhes.data.intervalo_pre_assinalado ?? false;
        intervaloMinutos = detalhes.data.intervalo_minutos;
      }
      return { registros, escalas: (escala.data ?? []) as EscalaPontoDia[], preAssinalado, intervaloMinutos };
    },
  });
  const sugestao = query.data ? sugerirPonto(agora, query.data.escalas, query.data.registros, query.data.preAssinalado) : null;
  return { ...query, sugestao };
}