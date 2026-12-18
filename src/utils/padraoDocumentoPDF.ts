/**
 * Padrão visual SenexCare para documentos PDF gerados (jsPDF).
 *
 * Regras (ver docs/padrao-documentos.md):
 *  - Fonte sem serifa (Helvetica) em todo o documento.
 *  - Cabeçalho: logo com respiro de 8 mm até o nome da empresa; CNPJ e
 *    endereço em uma linha cada, com fonte reduzida só o necessário para
 *    caber; cidade omitida quando já consta no endereço.
 *  - Demonstrativos/listas de valores em tabela simples (cabeçalho
 *    sombreado, linhas zebradas, moldura fina, total em destaque).
 *  - Texto corrido justificado.
 */
import type { jsPDF } from "jspdf";
import { marcaCarregada, marcarDocumentoComLogo } from "./marcaDocumento";

export const FONTE_DOCUMENTO = "helvetica";
/** Equivalente para visualização, impressão e renderização HTML dos mesmos documentos. */
export const FONTE_DOCUMENTO_HTML = "Arial, Helvetica, sans-serif";

const normalizar = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Linhas institucionais do cabeçalho, sem repetir a cidade já presente no endereço. */
export function linhasInstitucionais(
  cnpj?: string | null,
  endereco?: string | null,
  cidade?: string | null,
): string[] {
  const linhas: string[] = [];
  if (cnpj?.trim()) linhas.push(`CNPJ: ${cnpj.trim()}`);
  if (endereco?.trim()) linhas.push(endereco.trim());
  if (cidade?.trim()) {
    const base = normalizar(cidade.split(/[-/,]/)[0].trim());
    const jaConsta = !!endereco && !!base && normalizar(endereco).includes(base);
    if (!jaConsta) linhas.push(cidade.trim());
  }
  return linhas;
}

/** Escreve uma linha centralizada reduzindo a fonte (até `min`) para caber em `largura`. */
export function textoCentralizadoUmaLinha(
  doc: jsPDF, texto: string, centroX: number, y: number, largura: number, max = 9.5, min = 7,
) {
  let fs = max;
  doc.setFontSize(fs);
  while (fs > min && doc.getTextWidth(texto) > largura) { fs -= 0.25; doc.setFontSize(fs); }
  doc.text(texto, centroX, y, { align: "center" });
}

export interface CabecalhoInstitucional {
  nome: string;
  cnpj?: string | null;
  endereco?: string | null;
  cidade?: string | null;
  contato?: string | null;
  logo?: { data: string; w: number; h: number } | null;
}

/** Cabeçalho padrão (logo, nome, CNPJ, endereço, contato e divisor). Retorna o novo y. */
export function renderCabecalhoInstitucional(
  doc: jsPDF, emp: CabecalhoInstitucional, y: number, margin: number,
): number {
  const pageW = doc.internal.pageSize.getWidth();
  const largura = pageW - margin * 2;
  // Documentos levam sempre a logomarca do residencial (nunca a do sistema SenexCare); a logo configurada é a alternativa.
  const logo = marcaCarregada("horizontal") ?? emp.logo ?? null;
  if (logo) {
    const h = 13;
    const w = Math.min(h * (logo.w / logo.h), largura * 0.6);
    try { doc.addImage(logo.data, "PNG", (pageW - w) / 2, y, w, h, undefined, "FAST"); marcarDocumentoComLogo(doc); }
    catch { try { doc.addImage(logo.data, "JPEG", (pageW - w) / 2, y, w, h); marcarDocumentoComLogo(doc); } catch { /* sem logo */ } }
    y += h + 8;
  }
  doc.setTextColor(0);
  doc.setFont(FONTE_DOCUMENTO, "bold");
  doc.setFontSize(14);
  doc.text(emp.nome.toUpperCase(), pageW / 2, y, { align: "center" });
  y += 5;
  doc.setFont(FONTE_DOCUMENTO, "normal");
  const linhas = linhasInstitucionais(emp.cnpj, emp.endereco, emp.cidade);
  if (emp.contato?.trim()) linhas.push(emp.contato.trim());
  linhas.forEach((t) => { textoCentralizadoUmaLinha(doc, t, pageW / 2, y, largura); y += 4.2; });
  y += 3;
  // Divisor na cor da marca, compondo a identidade visual padronizada.
  doc.setDrawColor(0, 128, 55);
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageW - margin, y);
  doc.setDrawColor(0);
  doc.setFontSize(10);
  return y + 6;
}

/** Texto corrido justificado. Retorna o y após o parágrafo. */
export function renderTextoJustificado(
  doc: jsPDF, texto: string, x: number, y: number, largura: number, fonte = 11,
): number {
  doc.setFont(FONTE_DOCUMENTO, "normal");
  doc.setFontSize(fonte);
  const linhas: string[] = doc.splitTextToSize(texto, largura);
  doc.text(linhas, x, y, { align: "justify", maxWidth: largura, lineHeightFactor: 1.35 });
  return y + linhas.length * fonte * 0.49 + 2;
}

/**
 * Tabela simples de duas colunas (descrição / valor). Chame `linha()` para
 * cada item e `fechar()` ao final para desenhar a moldura; retorna y.
 */
export function iniciarTabelaPDF(
  doc: jsPDF, titulo: string | null, y: number, margin: number,
  colunas: [string, string] = ["DESCRIÇÃO", "VALOR"],
) {
  const pageW = doc.internal.pageSize.getWidth();
  const tabW = pageW - margin * 2;
  const rowH = 7;
  if (titulo) {
    doc.setFont(FONTE_DOCUMENTO, "bold");
    doc.setFontSize(10.5);
    doc.text(titulo, margin, y);
    y += 3;
  }
  const topo = y;
  doc.setFillColor(232, 238, 236);
  doc.rect(margin, y, tabW, rowH, "F");
  doc.setFont(FONTE_DOCUMENTO, "bold");
  doc.setFontSize(9);
  doc.setTextColor(70);
  doc.text(colunas[0], margin + 3, y + 4.7);
  doc.text(colunas[1], pageW - margin - 3, y + 4.7, { align: "right" });
  doc.setTextColor(0);
  y += rowH;
  doc.setFont(FONTE_DOCUMENTO, "normal");
  doc.setFontSize(10);
  let zebra = false;
  return {
    get y() { return y; },
    linha(label: string, valor: string, destaque = false) {
      if (destaque) {
        doc.setFillColor(245, 247, 246);
        doc.rect(margin, y, tabW, rowH, "F");
        doc.setDrawColor(200);
        doc.setLineWidth(0.2);
        doc.line(margin, y, pageW - margin, y);
        doc.setFont(FONTE_DOCUMENTO, "bold");
      } else if (zebra) {
        doc.setFillColor(250, 250, 250);
        doc.rect(margin, y, tabW, rowH, "F");
      }
      zebra = !zebra;
      const txt = (doc.splitTextToSize(label, tabW - 45)[0] as string) ?? label;
      doc.text(txt, margin + 3, y + 4.7);
      doc.text(valor, pageW - margin - 3, y + 4.7, { align: "right" });
      if (destaque) doc.setFont(FONTE_DOCUMENTO, "normal");
      y += rowH;
    },
    fechar(): number {
      doc.setDrawColor(200);
      doc.setLineWidth(0.25);
      doc.roundedRect(margin, topo, tabW, y - topo, 1.2, 1.2, "S");
      return y + 2;
    },
  };
}
