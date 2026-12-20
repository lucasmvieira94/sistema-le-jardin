import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { IncidenteDetalhe, IncidenteResumo } from "@/utils/incidentesSaude";

export interface ResidenteIncidente {
  id: string; nome_completo: string; quarto: string | null; data_nascimento: string | null; condicoes_medicas: string | null;
}

/** Chama uma operação `incidente_*`; o servidor decide o acesso e devolve o motivo em português. */
export async function rpcIncidente<T>(nome: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(nome as never, args as never);
  if (error) throw new Error(error.message || "Não foi possível concluir a operação.");
  return data as T;
}

export const useIncidentes = () =>
  useQuery({ queryKey: ["incidentes-saude"], queryFn: () => rpcIncidente<IncidenteResumo[]>("incidente_listar") });

export const useIncidente = (id: string | undefined) =>
  useQuery({
    queryKey: ["incidente-saude", id],
    queryFn: () => rpcIncidente<IncidenteDetalhe>("incidente_detalhe", { p_id: id }),
    enabled: !!id && /^[0-9a-f-]{36}$/i.test(id),
    retry: false,
  });

export const useResidentesIncidente = () =>
  useQuery({ queryKey: ["incidentes-saude-residentes"], queryFn: () => rpcIncidente<ResidenteIncidente[]>("incidente_residentes") });

/** Executa uma ação sobre a intercorrência e atualiza lista e detalhe. */
export function useAcaoIncidente(id?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ nome, args }: { nome: string; args?: Record<string, unknown> }) =>
      rpcIncidente<unknown>(nome, id ? { p_id: id, ...args } : args),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["incidentes-saude"] });
      if (id) qc.invalidateQueries({ queryKey: ["incidente-saude", id] });
    },
  });
}
