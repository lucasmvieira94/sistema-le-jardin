import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useTenantContext } from "@/contexts/TenantContext";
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

/** Cache is scoped to the signed-in user/PIN session and the selected institution. */
function useIdentidadeConsulta() {
  const { user } = useAuthSession();
  const { tenantId } = useTenantContext();
  let portal = "sem-passe";
  try {
    const sessao = JSON.parse(sessionStorage.getItem("funcionario_session") ?? "null");
    if (sessao?.id) portal = `${sessao.id}:${sessao.timestamp}`;
  } catch { /* The server will refuse an invalid pass. */ }
  return [user?.id ?? portal, tenantId];
}

export function useIncidentes() {
  const identidade = useIdentidadeConsulta();
  return useQuery({ queryKey: ["incidentes-saude", ...identidade], queryFn: () => rpcIncidente<IncidenteResumo[]>("incidente_listar"), gcTime: 0 });
}

export function useIncidente(id: string | undefined) {
  const identidade = useIdentidadeConsulta();
  return useQuery({
    queryKey: ["incidente-saude", id, ...identidade],
    queryFn: () => rpcIncidente<IncidenteDetalhe>("incidente_detalhe", { p_id: id }),
    enabled: !!id && /^[0-9a-f-]{36}$/i.test(id),
    retry: false, gcTime: 0,
  });
}

export function useResidentesIncidente() {
  const identidade = useIdentidadeConsulta();
  return useQuery({ queryKey: ["incidentes-saude-residentes", ...identidade], queryFn: () => rpcIncidente<ResidenteIncidente[]>("incidente_residentes"), gcTime: 0 });
}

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
