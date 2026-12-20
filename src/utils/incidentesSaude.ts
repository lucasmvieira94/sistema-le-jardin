/**
 * Regras puras do módulo Intercorrências de Saúde e Transferência Hospitalar.
 * O servidor (RPCs `incidente_*`) é quem autoriza, valida e trava o registro;
 * estas funções espelham as regras na tela para orientar quem está registrando.
 */

export type StatusIncidente = "OPEN" | "PENDING_SIGNATURES" | "CLOSED" | "TRANSFERRED";
export type Gravidade = "LOW" | "MODERATE" | "HIGH" | "EMERGENCY";
export type PapelAssinatura = "CUIDADORA_TESTEMUNHA" | "TECNICA_ENFERMAGEM_RESP" | "RESPONSAVEL_TECNICA";

export const TIPOS_INCIDENTE = [
  "Queda", "Alteração de PA/HGT", "Febre", "Desconforto Respiratório",
  "Rebaixamento de Consciência", "Ferimento/Sangramento", "Engasgo", "Outro",
] as const;
export const LOCAIS_INCIDENTE = ["Quarto", "Banheiro", "Sala de Convivência", "Refeitório", "Área Externa"] as const;
export const TRANSPORTES = ["SAMU", "Ambulância Particular", "Veículo da Família"] as const;

export const STATUS_INCIDENTE: Record<StatusIncidente, { rotulo: string; aba: string; classe: string }> = {
  OPEN: { rotulo: "Em aberto", aba: "Em Aberto", classe: "bg-blue-100 text-blue-800 border-blue-200" },
  PENDING_SIGNATURES: { rotulo: "Aguardando assinaturas", aba: "Aguardando Assinaturas", classe: "bg-amber-100 text-amber-900 border-amber-200" },
  CLOSED: { rotulo: "Encerrada", aba: "Encerradas", classe: "bg-slate-100 text-slate-800 border-slate-200" },
  TRANSFERRED: { rotulo: "Transferida", aba: "Transferidas", classe: "bg-purple-100 text-purple-800 border-purple-200" },
};

/** Cores de alerta: baixa = verde, moderada = amarelo, alta = laranja, emergência = vermelho. */
export const GRAVIDADES: Record<Gravidade, { rotulo: string; classe: string; borda: string; ativo: string }> = {
  LOW: { rotulo: "Baixa", classe: "bg-green-100 text-green-800 border-green-300", borda: "border-l-green-500", ativo: "bg-green-600 text-white border-green-600" },
  MODERATE: { rotulo: "Moderada", classe: "bg-yellow-100 text-yellow-900 border-yellow-300", borda: "border-l-yellow-400", ativo: "bg-yellow-400 text-yellow-950 border-yellow-400" },
  HIGH: { rotulo: "Alta", classe: "bg-orange-100 text-orange-900 border-orange-300", borda: "border-l-orange-500", ativo: "bg-orange-500 text-white border-orange-500" },
  EMERGENCY: { rotulo: "Emergência", classe: "bg-red-100 text-red-800 border-red-300", borda: "border-l-red-600", ativo: "bg-red-600 text-white border-red-600" },
};

export const PAPEIS: Record<PapelAssinatura, string> = {
  CUIDADORA_TESTEMUNHA: "Cuidadora presente (testemunha)",
  TECNICA_ENFERMAGEM_RESP: "Técnica de Enfermagem Responsável",
  RESPONSAVEL_TECNICA: "Responsável Técnica",
};

export const CONTATO_FAMILIAR = { ANSWERED: "Atendeu", RETURNED: "Retornou a ligação", NO_ANSWER: "Não atendeu" } as const;
export const ACOMPANHANTE = { FAMILY: "Familiar", CAREGIVER: "Cuidadora" } as const;

export const TERMO_ANUENCIA =
  "Declaramos, para os devidos fins assistenciais e administrativos, que as informações acima relatadas correspondem fielmente aos fatos presenciados e às condutas prestadas durante o plantão.";

/** Checklist de saída para o hospital (5 itens). */
export const CHECKLIST_TRANSFERENCIA = [
  { campo: "sent_id_documents", rotulo: "RG/CPF" },
  { campo: "sent_health_card_or_sus", rotulo: "Cartão SUS/Convênio" },
  { campo: "sent_medication_list", rotulo: "Lista de medicações em uso" },
  { campo: "sent_allergies_report", rotulo: "Relatório de alergias" },
  { campo: "sent_incident_copy", rotulo: "Cópia do registro" },
] as const;
export type CampoChecklist = (typeof CHECKLIST_TRANSFERENCIA)[number]["campo"];

export interface IncidenteResumo {
  id: string; protocol_code: string; status: StatusIncidente; severity: Gravidade;
  incident_type: string; location: string; occurred_at: string; resident_name: string;
  quarto: string | null; transferencia: boolean; papeis_assinados: PapelAssinatura[];
}
export interface SinalVital {
  id: string; recorded_at: string; recorded_by_name: string; blood_pressure: string | null;
  heart_rate: number | null; respiratory_rate: number | null; spo2: number | null;
  temperature: number | null; hgt: number | null; notes: string | null;
}
export type Transferencia = {
  destination_hospital: string; transport_type: string; departure_time: string;
  companion_type: keyof typeof ACOMPANHANTE; companion_name: string | null;
} & Record<CampoChecklist, boolean>;
export interface AssinaturaIncidente {
  id: string; signer_name: string; role_at_event: PapelAssinatura; signed_at: string; signature_hash: string;
}
export interface IncidenteDetalhe {
  id: string; protocol_code: string; status: StatusIncidente; severity: Gravidade;
  incident_type: string; location: string; occurred_at: string; detected_at: string;
  resident_name: string; opened_by_name: string; factual_description: string; immediate_actions: string;
  family_contacted_name: string | null; family_contact_time: string | null;
  family_contact_status: keyof typeof CONTATO_FAMILIAR | null;
  medical_service_called: string | null; medical_call_protocol: string | null;
  document_hash_sha256: string | null; qr_validation_url: string | null; closed_at: string | null;
  residente: { quarto: string | null; data_nascimento: string | null; condicoes_medicas: string | null } | null;
  sinais_vitais: SinalVital[]; transferencia: Transferencia | null; assinaturas: AssinaturaIncidente[];
  pode_encerrar: boolean;
  contexto: { nome: string; papel: PapelAssinatura | null; ja_assinou: boolean };
}

export const encerrado = (s: StatusIncidente) => s === "CLOSED" || s === "TRANSFERRED";

/**
 * Regra de travamento do encerramento: pelo menos uma cuidadora presente e
 * pelo menos a técnica de enfermagem responsável ou a responsável técnica.
 */
export function pendenciasAssinatura(papeis: PapelAssinatura[]): string[] {
  const falta: string[] = [];
  if (!papeis.includes("CUIDADORA_TESTEMUNHA")) falta.push("Cuidadora presente");
  if (!papeis.includes("TECNICA_ENFERMAGEM_RESP") && !papeis.includes("RESPONSAVEL_TECNICA")) {
    falta.push("Técnica de Enfermagem Responsável ou Responsável Técnica");
  }
  return falta;
}
export const podeEncerrar = (papeis: PapelAssinatura[]) => pendenciasAssinatura(papeis).length === 0;

/** Itens do checklist que não acompanharam o residente. */
export function itensNaoEnviados(t: Partial<Record<CampoChecklist, boolean>> | null | undefined): string[] {
  if (!t) return [];
  return CHECKLIST_TRANSFERENCIA.filter((i) => !t[i.campo]).map((i) => i.rotulo);
}

export interface FormSinais { pa: string; fc: string; fr: string; spo2: string; temp: string; hgt: string; obs: string }
export const SINAIS_VAZIO: FormSinais = { pa: "", fc: "", fr: "", spo2: "", temp: "", hgt: "", obs: "" };

const FAIXAS = {
  fc: { min: 20, max: 250, nome: "Frequência cardíaca" },
  fr: { min: 4, max: 80, nome: "Frequência respiratória" },
  spo2: { min: 30, max: 100, nome: "Saturação" },
  temp: { min: 30, max: 45, nome: "Temperatura" },
  hgt: { min: 10, max: 900, nome: "Glicemia (HGT)" },
} as const;

/** Confere a aferição antes de enviar (mesmas faixas do servidor). Aceita vírgula na temperatura e "/" na PA. */
export function validarSinais(f: FormSinais):
  | { erro: string }
  | { valores: { p_blood_pressure: string | null; p_heart_rate: number | null; p_respiratory_rate: number | null; p_spo2: number | null; p_temperature: number | null; p_hgt: number | null; p_notes: string | null } } {
  const pa = f.pa.trim().toLowerCase().replace(/[/\s]+/g, "x") || null;
  if (pa && !/^\d{2,3}x\d{2,3}$/.test(pa)) return { erro: "Pressão arterial deve estar no formato 120x80" };
  const num: Record<string, number | null> = {};
  for (const campo of ["fc", "fr", "spo2", "temp", "hgt"] as const) {
    const bruto = f[campo].trim().replace(",", ".");
    if (!bruto) { num[campo] = null; continue; }
    const n = Number(bruto);
    const { min, max, nome } = FAIXAS[campo];
    if (!Number.isFinite(n) || (campo !== "temp" && !Number.isInteger(n))) return { erro: `${nome}: informe um número válido` };
    if (n < min || n > max) return { erro: `${nome} fora do intervalo aceito (${min} a ${max})` };
    num[campo] = n;
  }
  if (!pa && Object.values(num).every((v) => v === null)) return { erro: "Informe ao menos um sinal vital" };
  return { valores: {
    p_blood_pressure: pa, p_heart_rate: num.fc, p_respiratory_rate: num.fr, p_spo2: num.spo2,
    p_temperature: num.temp, p_hgt: num.hgt, p_notes: f.obs.trim() || null,
  } };
}

/** Converte o valor de um campo datetime-local (horário de Brasília) em instante ISO. */
export function paraIsoBrasilia(local: string): string | null {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local) ? `${local}:00-03:00` : null;
}

/** Linha legível de uma aferição, só com o que foi medido. */
export function textoSinais(s: SinalVital): string {
  return [
    s.blood_pressure && `PA ${s.blood_pressure} mmHg`, s.heart_rate != null && `FC ${s.heart_rate} bpm`,
    s.respiratory_rate != null && `FR ${s.respiratory_rate} irpm`, s.spo2 != null && `SpO₂ ${s.spo2}%`,
    s.temperature != null && `Temp ${String(s.temperature).replace(".", ",")} °C`, s.hgt != null && `HGT ${s.hgt} mg/dL`,
  ].filter(Boolean).join(" · ");
}

/** Endereço base das telas: gestão (com menu lateral) ou portal do colaborador. */
export const baseIncidentes = (pathname: string) =>
  pathname.startsWith("/gestao-intercorrencias") ? "/gestao-intercorrencias" : "/intercorrencias";

export const DOMINIO_VALIDACAO = "https://senexcare.app";
