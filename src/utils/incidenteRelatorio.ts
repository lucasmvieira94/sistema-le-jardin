/**
 * Vias impressas da intercorrência de saúde (docs/padrao-documentos.md):
 *  - "completo": relatório para família/arquivo, com a linha do tempo inteira;
 *  - "transferencia": resumo de uma página para a equipe médica/hospital.
 * As duas usam a logomarca do residencial e o rodapé único (um QR Code e um
 * espaço SXCare com todas as assinaturas), apontando para /validar/:hash.
 */
import QRCode from "qrcode";
import { rodapeDocumentoHTML, type RegistroAssinaturaDocumento, type SeloAutenticidade } from "@/utils/rodapeDocumento";
import { urlMarca } from "@/utils/marcaDocumento";
import { formatarTimestampDataHora } from "@/utils/formatTimestamp";
import {
  ACOMPANHANTE, CHECKLIST_TRANSFERENCIA, CONTATO_FAMILIAR, DOMINIO_VALIDACAO, GRAVIDADES, PAPEIS,
  textoSinais, type IncidenteDetalhe,
} from "@/utils/incidentesSaude";

export type TipoRelatorio = "completo" | "transferencia";

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));
const dh = (v: string | null | undefined) => (v ? formatarTimestampDataHora(v) : "—");
const linha = (rotulo: string, valor: unknown) => `<tr><th>${esc(rotulo)}</th><td>${esc(valor || "—")}</td></tr>`;

export const urlValidacao = (hash: string) => `${DOMINIO_VALIDACAO}/validar/${hash}`;

export const assinaturasDoRodape = (d: IncidenteDetalhe): RegistroAssinaturaDocumento[] =>
  d.assinaturas.map((a) => ({ nome: a.signer_name, papel: PAPEIS[a.role_at_event], assinadoEm: a.signed_at }));

function blocoSinais(d: IncidenteDetalhe): string {
  if (!d.sinais_vitais.length) return "<p>Nenhuma aferição registrada.</p>";
  return `<table class="grade"><thead><tr><th>Data/hora</th><th>Aferição</th><th>Por</th></tr></thead><tbody>${d.sinais_vitais
    .map((s) => `<tr><td>${esc(dh(s.recorded_at))}</td><td>${esc(textoSinais(s))}${s.notes ? `<br/><em>${esc(s.notes)}</em>` : ""}</td><td>${esc(s.recorded_by_name)}</td></tr>`)
    .join("")}</tbody></table>`;
}

function blocoTransferencia(d: IncidenteDetalhe): string {
  const t = d.transferencia;
  if (!t) return "";
  return `<h2>Transferência hospitalar</h2><table class="dados">
    ${linha("Hospital de destino", t.destination_hospital)}${linha("Transporte", t.transport_type)}
    ${linha("Saída", dh(t.departure_time))}${linha("Acompanhante", `${ACOMPANHANTE[t.companion_type] ?? ""}${t.companion_name ? ` — ${t.companion_name}` : ""}`)}
  </table>
  <h3>Checklist de saída</h3><ul class="checklist">${CHECKLIST_TRANSFERENCIA
    .map((i) => `<li>${t[i.campo] ? "☑" : "☐"} ${esc(i.rotulo)}${t[i.campo] ? "" : " <strong>(não enviado)</strong>"}</li>`).join("")}</ul>`;
}

/** Monta o HTML completo da via (função pura, testável). */
export function montarRelatorioIncidente(d: IncidenteDetalhe, tipo: TipoRelatorio, selo: SeloAutenticidade): string {
  const resumo = tipo === "transferencia";
  const titulo = resumo ? "Resumo de Transferência Hospitalar" : "Relatório de Intercorrência de Saúde";
  const comunicacao = `<h2>Comunicação externa</h2><table class="dados">
    ${linha("Familiar contatado", d.family_contacted_name)}${linha("Horário do contato", dh(d.family_contact_time))}
    ${linha("Situação do contato", d.family_contact_status ? CONTATO_FAMILIAR[d.family_contact_status] : "")}
    ${linha("Serviço médico acionado", d.medical_service_called)}${linha("Protocolo do atendimento", d.medical_call_protocol)}
  </table>`;
  const assinaturas = `<h2>Assinaturas</h2><p class="termo">${esc("Declaramos, para os devidos fins assistenciais e administrativos, que as informações acima relatadas correspondem fielmente aos fatos presenciados e às condutas prestadas durante o plantão.")}</p>
    <table class="grade"><thead><tr><th>Profissional</th><th>Função no evento</th><th>Data/hora</th><th>Código da assinatura</th></tr></thead><tbody>${d.assinaturas
      .map((a) => `<tr><td>${esc(a.signer_name)}</td><td>${esc(PAPEIS[a.role_at_event])}</td><td>${esc(dh(a.signed_at))}</td><td class="mono">${esc(a.signature_hash)}</td></tr>`).join("")}</tbody></table>`;
  const corpo = `
    <header><img src="${esc(urlMarca("horizontal"))}" alt="Le Jardin Residencial Sênior" />
      <div><h1>${esc(titulo)}</h1><p>Protocolo <strong>${esc(d.protocol_code)}</strong> · Encerrado em ${esc(dh(d.closed_at))}</p></div></header>
    <h2>Residente e evento</h2><table class="dados">
      ${linha("Residente", d.resident_name)}${linha("Quarto", d.residente?.quarto)}
      ${linha("Alergias / condições", d.residente?.condicoes_medicas)}
      ${linha("Tipo", d.incident_type)}${linha("Gravidade", GRAVIDADES[d.severity]?.rotulo)}${linha("Local", d.location)}
      ${linha("Ocorrência", dh(d.occurred_at))}${linha("Detecção", dh(d.detected_at))}${linha("Registrado por", d.opened_by_name)}
    </table>
    <h2>Relato objetivo dos fatos</h2><p class="texto">${esc(d.factual_description)}</p>
    <h2>Condutas imediatas</h2><p class="texto">${esc(d.immediate_actions)}</p>
    <h2>Sinais vitais</h2>${blocoSinais(d)}
    ${resumo ? "" : comunicacao}
    ${blocoTransferencia(d)}
    ${resumo ? "" : assinaturas}
    ${rodapeDocumentoHTML(selo, assinaturasDoRodape(d))}`;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"/><title>${esc(d.protocol_code)} — ${esc(titulo)}</title><style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; font-size: ${resumo ? "9.5pt" : "10.5pt"}; color: #1a1a1a; line-height: 1.4; margin: 0; }
    header { display: flex; align-items: center; gap: 14px; border-bottom: 2px solid #008037; padding-bottom: 8px; margin-bottom: 10px; }
    header img { height: 52px; }
    h1 { font-size: 14pt; margin: 0; } header p { margin: 2px 0 0; }
    h2 { font-size: 11pt; margin: 12px 0 4px; color: #008037; break-after: avoid; }
    h3 { font-size: 10pt; margin: 8px 0 2px; break-after: avoid; }
    table { width: 100%; border-collapse: collapse; } tr { break-inside: avoid; }
    .dados th { width: 32%; text-align: left; font-weight: 600; padding: 2px 6px 2px 0; vertical-align: top; }
    .dados td { padding: 2px 0; }
    .grade th, .grade td { border: 1px solid #999; padding: 3px 5px; text-align: left; vertical-align: top; }
    .grade th { background: #f0f0f0; }
    .texto { white-space: pre-wrap; text-align: justify; margin: 0; }
    .termo { text-align: justify; font-style: italic; }
    .mono { font-family: monospace; font-size: 7pt; word-break: break-all; }
    .checklist { list-style: none; padding: 0; margin: 0; columns: ${resumo ? 2 : 1}; }
    .autenticidade { break-inside: avoid; }
  </style></head><body>${corpo}</body></html>`;
}

/** Abre a via em uma janela e chama a impressão depois que logo e QR carregarem. */
export async function imprimirRelatorioIncidente(d: IncidenteDetalhe, tipo: TipoRelatorio): Promise<void> {
  if (!d.document_hash_sha256) throw new Error("O relatório oficial só existe depois do encerramento.");
  const janela = window.open("", "_blank");
  if (!janela) throw new Error("Libere a abertura de janelas neste navegador para gerar o relatório.");
  const url = urlValidacao(d.document_hash_sha256);
  const qrDataUrl = await QRCode.toDataURL(url, { margin: 1, width: 240 });
  janela.document.write(montarRelatorioIncidente(d, tipo, { id: d.protocol_code, hash: d.document_hash_sha256, urlVerificacao: url, qrDataUrl }));
  janela.document.close();
  await Promise.all(Array.from(janela.document.images).map((img) => img.decode().catch(() => undefined)));
  janela.focus();
  janela.print();
}
