import { useCallback, useEffect, useMemo, useState } from "react";
import { formatInTimeZone } from "date-fns-tz";
import { supabase } from "@/integrations/supabase/client";
import { diaAnterior, ocorrenciasDoDia, orientacoesVigentes, PLANTAO_PADRAO, type ExecucaoRotina, type HorariosPlantao, type RotinaCuidado } from "@/utils/rotinasCuidados";

/** Rotinas vigentes + registros de hoje, recalculando o status a cada minuto. */
export function useRotinasDia(residenteId?: string) {
  const [rotinas, setRotinas] = useState<RotinaCuidado[] | null>(null);
  const [execucoes, setExecucoes] = useState<ExecucaoRotina[]>([]);
  // Relógio e horários de plantão do servidor: a lista mostra o mesmo plantão que a confirmação aceita.
  const [desvioMs, setDesvioMs] = useState(0);
  const [plantao, setPlantao] = useState<HorariosPlantao>(PLANTAO_PADRAO);
  const [agora, setAgora] = useState(new Date());
  useEffect(() => {
    void (async () => {
      const t0 = Date.now();
      const { data } = await supabase.rpc("portal_plantao_atual" as any);
      const d = data as { agora?: string; plantao?: HorariosPlantao } | null;
      if (d?.agora) { const ms = new Date(d.agora).getTime() - (t0 + Date.now()) / 2; setDesvioMs(ms); setAgora(new Date(Date.now() + ms)); }
      if (d?.plantao?.diurno && d.plantao.noturno) setPlantao(d.plantao);
    })();
  }, []);
  const dia = formatInTimeZone(agora, "America/Sao_Paulo", "yyyy-MM-dd");
  const carregar = useCallback(async () => {
    const [r, e] = await Promise.all([
      supabase.rpc("portal_rotinas_listar" as any, { _residente_id: residenteId ?? null, _incluir_encerradas: false }),
      supabase.rpc("portal_rotinas_execucoes" as any, { _inicio: diaAnterior(dia), _fim: dia, _residente_id: residenteId ?? null }),
    ]);
    setRotinas((r.data as RotinaCuidado[]) ?? []); setExecucoes((e.data as ExecucaoRotina[]) ?? []);
  }, [residenteId, dia]);
  useEffect(() => { carregar(); const t = setInterval(() => setAgora(new Date(Date.now() + desvioMs)), 60000); return () => clearInterval(t); }, [carregar, desvioMs]);
  const [h, m] = formatInTimeZone(agora, "America/Sao_Paulo", "HH:mm").split(":").map(Number);
  const ocorrencias = useMemo(() => ocorrenciasDoDia(rotinas ?? [], execucoes, dia, h * 60 + m, plantao), [rotinas, execucoes, dia, h, m, plantao]);
  const orientacoes = useMemo(() => orientacoesVigentes(rotinas ?? [], dia), [rotinas, dia]);
  return { rotinas, ocorrencias, orientacoes, carregar };
}
