/**
 * Identidade visual do residencial (Le Jardin) aplicada aos documentos (docs/padrao-documentos.md).
 * A marca SenexCare é só do sistema (src/assets/marca-senex-*.png) e nunca entra em documento:
 * os arquivos public/marca-*.png são exclusivos dos documentos.
 *
 *  - `horizontal`: logomarca do cabeçalho institucional (PDF e HTML).
 *  - `emblema`: flor usada como marca d'água discreta nos documentos sem logo.
 *
 * As imagens ficam em /public para funcionar também nas janelas de impressão,
 * que não têm a origem do app como base para URLs relativas.
 */
import type { jsPDF } from "jspdf";

export type VarianteMarca = "horizontal" | "vertical" | "emblema";
export interface ImagemMarca { data: string; w: number; h: number }

export const COR_MARCA = { verde: [0, 128, 55] as [number, number, number], hex: "#008037" };

const cache: Partial<Record<VarianteMarca, ImagemMarca | null>> = {};
const FLAG_LOGO = "__senexComLogo";

/** URL absoluta da marca (necessária em janelas de impressão abertas com about:blank). */
export function urlMarca(v: VarianteMarca): string {
  const origem = typeof window !== "undefined" ? window.location.origin : "https://senexcare.app";
  return `${origem}/marca-${v}.png`;
}

async function carregar(v: VarianteMarca): Promise<ImagemMarca | null> {
  if (v in cache) return cache[v] ?? null;
  try {
    const blob = await (await fetch(urlMarca(v))).blob();
    const data: string = await new Promise((ok, erro) => {
      const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = erro; r.readAsDataURL(blob);
    });
    const dim: { w: number; h: number } = await new Promise((ok) => {
      const img = new Image(); img.onload = () => ok({ w: img.naturalWidth, h: img.naturalHeight }); img.onerror = () => ok({ w: 1, h: 1 }); img.src = data;
    });
    cache[v] = { data, ...dim };
  } catch { cache[v] = null; }
  return cache[v] ?? null;
}

/** Pré-carrega as marcas; chame antes de desenhar um PDF (os renderizadores são síncronos). */
export async function prepararMarcaDocumento(): Promise<void> {
  await Promise.all([carregar("horizontal"), carregar("emblema")]);
}

export const marcaCarregada = (v: VarianteMarca): ImagemMarca | null => cache[v] ?? null;

/** Registra que o documento já exibe a logomarca (então não recebe marca d'água). */
export function marcarDocumentoComLogo(doc: jsPDF): void { (doc as unknown as Record<string, unknown>)[FLAG_LOGO] = true; }
export const documentoTemLogo = (doc: jsPDF): boolean => !!(doc as unknown as Record<string, unknown>)[FLAG_LOGO];

/** Emblema centralizado, quase transparente, em todas as páginas existentes. */
export function aplicarMarcaDagua(doc: jsPDF, opacidade = 0.06): void {
  const emblema = marcaCarregada("emblema");
  if (!emblema) return;
  const d = doc as unknown as { GState?: new (o: { opacity: number }) => unknown; setGState?: (g: unknown) => void };
  const atual = (doc.internal as unknown as { getCurrentPageInfo: () => { pageNumber: number } }).getCurrentPageInfo().pageNumber;
  for (let p = 1; p <= doc.getNumberOfPages(); p++) {
    doc.setPage(p);
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
    const lado = Math.min(W, H) * 0.55;
    try {
      if (d.GState && d.setGState) d.setGState(new d.GState({ opacity: opacidade }));
      doc.addImage(emblema.data, "PNG", (W - lado) / 2, (H - lado) / 2, lado, lado, "marca-emblema", "FAST");
    } catch { /* sem marca d'água */ }
    finally { if (d.GState && d.setGState) d.setGState(new d.GState({ opacity: 1 })); }
  }
  doc.setPage(atual);
}

/** CSS de marca d'água para documentos HTML/impressão sem logo. */
export function estiloMarcaDaguaHTML(opacidade = 0.06): string {
  return `body{position:relative}body::before{content:"";position:fixed;inset:0;background:url("${urlMarca("emblema")}") center/55% no-repeat;opacity:${opacidade};pointer-events:none;z-index:0}`;
}

/** Abre o diálogo de impressão só depois que logos e QR Codes carregarem. */
export function imprimirQuandoPronto(janela: Window, limiteMs = 6000): void {
  const imgs = Array.from(janela.document.images);
  const prontas = imgs.map((img) => img.complete && img.naturalWidth > 0
    ? Promise.resolve()
    : new Promise<void>((ok) => { img.addEventListener("load", () => ok(), { once: true }); img.addEventListener("error", () => ok(), { once: true }); }));
  const limite = new Promise<void>((ok) => setTimeout(ok, limiteMs));
  void Promise.race([Promise.all(prontas), limite]).then(() => { janela.focus(); janela.print(); });
}
