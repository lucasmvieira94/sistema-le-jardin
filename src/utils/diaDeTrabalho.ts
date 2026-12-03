/**
 * Regra única de dia de trabalho x folga. Espelho exato da função do banco
 * `public.dia_de_trabalho(jornada, inicio, data)`, usada por Minha Escala e
 * pela Folha de Ponto — os alertas de frequência devem dar o mesmo resultado.
 * Datas em ISO (AAAA-MM-DD), sem fuso.
 */
const DIA_MS = 86_400_000;
const utc = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const mod = (n: number, m: number) => ((n % m) + m) % m;

export function diaDeTrabalho(jornada: string | null | undefined, inicioISO: string | null | undefined, dataISO: string): boolean {
  const dias = Math.round((utc(dataISO) - utc(inicioISO || dataISO)) / DIA_MS);
  const dow = new Date(utc(dataISO)).getUTCDay();
  switch ((jornada || "").toLowerCase()) {
    case "12x36": return mod(dias, 2) === 0;
    case "24x48": return mod(dias, 3) === 0;
    case "24x72": return mod(dias, 4) === 0;
    case "4x2": return mod(dias, 6) < 4;
    case "6x1": return mod(dias, 7) !== 6;
    case "44h_8h_segsab":
    case "44h_8h_segsex_4h_sab":
    case "36h_6h_seg_sab": return dow >= 1 && dow <= 6;
    default: return dow >= 1 && dow <= 5; // 5x2 / 40h_8h_segsex / não informado
  }
}
