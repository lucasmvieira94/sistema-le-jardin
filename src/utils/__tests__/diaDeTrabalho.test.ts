import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { diaDeTrabalho } from "../diaDeTrabalho";
import { estaEmFolga } from "../monitoramentoPonto";

// Casos: [jornada, início do período, data, trabalha?]. 2026-12-02 é quarta-feira.
const casos: [string, string, string, boolean][] = [
  ["40h_8h_segsex", "2026-12-02", "2026-12-04", true],   // sexta
  ["40h_8h_segsex", "2026-12-02", "2026-12-05", false],  // sábado
  ["5x2", "2026-12-02", "2026-12-06", false],            // troca na quarta: domingo segue folga
  ["5x2", "2026-12-02", "2026-12-07", true],             // segunda trabalha (antes contava ciclo do início)
  ["12x36", "2026-12-02", "2026-12-02", true],
  ["12x36", "2026-12-02", "2026-12-03", false],
  ["12x36", "2026-12-02", "2026-12-01", false],          // antes do início
  ["24x48", "2026-12-02", "2026-12-05", true],
  ["24x72", "2026-12-02", "2026-12-04", false],
  ["6x1", "2026-12-02", "2026-12-08", false],
  ["4x2", "2026-12-02", "2026-12-06", false],
  ["36h_6h_seg_sab", "2026-12-02", "2026-12-05", true],
  ["44h_8h_segsex_4h_sab", "2026-12-02", "2026-12-06", false],
];

const db = new PGlite();
beforeAll(async () => {
  const sql = readFileSync("supabase/migrations/20261203194226_5917708d-74e3-49a5-8be6-1db244eedd11.sql", "utf8");
  await db.exec("CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;");
  await db.exec(sql.slice(0, sql.indexOf("CREATE OR REPLACE FUNCTION public.gerar_folha_ponto_mensal")));
});
afterAll(async () => { await db.close(); });

describe("regra única de dia de trabalho", () => {
  it.each(casos)("%s início %s em %s → trabalha=%s (app)", (j, ini, d, esperado) => {
    expect(diaDeTrabalho(j, ini, d)).toBe(esperado);
    expect(estaEmFolga(j, ini, d)).toBe(!esperado);
  });
  it("banco (Minha Escala e Folha de Ponto) dá o mesmo resultado em todos os casos", async () => {
    for (const [j, ini, d, esperado] of casos) {
      const r = await db.query<{ t: boolean }>("SELECT public.dia_de_trabalho($1,$2::date,$3::date) t", [j, ini, d]);
      expect([j, d, r.rows[0].t]).toEqual([j, d, esperado]);
    }
  });
});
