/**
 * Paginação A4 de documentos HTML (contrato, distrato) por blocos de texto.
 *
 * Antes, a imagem do documento era fatiada por altura fixa e a virada de
 * página podia cortar uma linha ao meio. Agora cada corte cai numa faixa
 * branca da imagem renderizada, fora de imagens, títulos, linhas de tabela e
 * blocos com `break-inside: avoid` (assinaturas, rodapé de autenticidade).
 */
import html2canvas from "html2canvas";
import type { jsPDF } from "jspdf";

export interface Faixa { topo: number; base: number }

/**
 * Escolhe os cortes (px) subindo a partir do limite da página até achar uma
 * posição onde `podeCortar` aceite (faixa em branco fora de bloco indivisível).
 * Função pura, testável.
 */
export function calcularCortes(alturaTotal: number, alturaPagina: number, podeCortar: (y: number) => boolean): number[] {
  const cortes: number[] = [];
  let inicio = 0;
  while (alturaTotal - inicio > alturaPagina) {
    const limite = Math.floor(inicio + alturaPagina);
    let corte = limite;
    for (let y = limite; y > inicio + alturaPagina * 0.4; y--) { // evita páginas quase vazias
      if (podeCortar(y)) { corte = y; break; }
    }
    cortes.push(corte);
    inicio = corte;
  }
  return cortes;
}

/** Faixas que atravessam `y`. */
export const atravessaFaixa = (faixas: Faixa[], y: number) => faixas.some((f) => f.topo < y && f.base > y);

function medirBlocos(raiz: HTMLElement): Faixa[] {
  const origem = raiz.getBoundingClientRect().top;
  const faixas: Faixa[] = [];
  raiz.querySelectorAll<HTMLElement>("img, svg, canvas, tr, .assinatura-row, .autenticidade, h1, h2, h3").forEach((el) => {
    const cs = getComputedStyle(el);
    if (el.matches("img, svg, canvas, tr, h1, h2, h3") || cs.breakInside === "avoid" || cs.pageBreakInside === "avoid") {
      const r = el.getBoundingClientRect();
      if (r.height > 0) faixas.push({ topo: r.top - origem - 2, base: r.bottom - origem + 2 });
    }
  });
  return faixas;
}

/** Desenha `raiz` (já no DOM, largura = área útil) em páginas A4 de `pdf`. */
export async function renderHtmlEmPaginasA4(pdf: jsPDF, raiz: HTMLElement, margemMm = 20): Promise<void> {
  // Mede só depois que logos e QR Codes carregarem; senão o layout muda entre a medição e a captura.
  await Promise.all(Array.from(raiz.querySelectorAll("img")).map((img) =>
    img.complete && img.naturalWidth > 0 ? Promise.resolve() : img.decode().catch(() => undefined)));
  if (document.fonts?.ready) await document.fonts.ready;
  const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
  const larguraMm = W - 2 * margemMm, utilMm = H - 2 * margemMm;
  const larguraPx = raiz.getBoundingClientRect().width;
  const pxPorMm = larguraPx / larguraMm;
  const faixas = medirBlocos(raiz);
  // Folga inferior: o html2canvas desenha o texto alguns px abaixo do layout do DOM.
  raiz.style.paddingBottom = "12px";
  const alturaPx = raiz.scrollHeight;
  const escala = 2;
  const canvas = await html2canvas(raiz, { scale: escala, useCORS: true, logging: false, backgroundColor: "#ffffff", width: raiz.scrollWidth, height: alturaPx });
  // O corte é decidido na própria imagem: uma linha de pixels totalmente branca
  // (com 2 px de folga acima e abaixo) nunca atravessa texto.
  const ctx0 = canvas.getContext("2d")!;
  const linhaBranca = (yCss: number) => {
    const y0 = Math.max(0, Math.round((yCss - 2) * escala)), h = 4 * escala;
    if (y0 + h > canvas.height) return false;
    const d = ctx0.getImageData(0, y0, canvas.width, h).data;
    for (let i = 0; i < d.length; i += 4) if (d[i] < 235 || d[i + 1] < 235 || d[i + 2] < 235) return false;
    return true;
  };
  const cortes = calcularCortes(alturaPx, utilMm * pxPorMm, (y) => !atravessaFaixa(faixas, y) && linhaBranca(y));
  const limites = [0, ...cortes, alturaPx];
  for (let i = 0; i < limites.length - 1; i++) {
    const y0 = Math.round(limites[i] * escala), y1 = Math.min(canvas.height, Math.round(limites[i + 1] * escala));
    if (y1 <= y0) continue;
    const fatia = document.createElement("canvas");
    fatia.width = canvas.width; fatia.height = y1 - y0;
    const ctx = fatia.getContext("2d")!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, fatia.width, fatia.height);
    ctx.drawImage(canvas, 0, y0, canvas.width, y1 - y0, 0, 0, canvas.width, y1 - y0);
    if (i > 0) pdf.addPage();
    pdf.addImage(fatia.toDataURL("image/jpeg", 0.92), "JPEG", margemMm, margemMm, larguraMm, (y1 - y0) / escala / pxPorMm, undefined, "FAST");
  }
}
