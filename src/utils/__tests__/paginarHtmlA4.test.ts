import { describe, expect, it } from "vitest";
import { atravessaFaixa, calcularCortes } from "../paginarHtmlA4";

describe("paginação A4 por blocos", () => {
  // linhas de texto ocupam [20i, 20i+16]; os vãos (16..20) são brancos
  const branco = (y: number) => y % 20 > 16;

  it("nunca corta uma linha de texto ao meio", () => {
    const cortes = calcularCortes(300, 110, branco);
    expect(cortes.length).toBeGreaterThan(0);
    for (const c of cortes) expect(branco(c)).toBe(true);
    expect(cortes[0]).toBeLessThanOrEqual(110);
  });

  it("leva um bloco indivisível inteiro para a página seguinte", () => {
    const blocos = [{ topo: 60, base: 160 }];
    const cortes = calcularCortes(200, 120, (y) => branco(y) && !atravessaFaixa(blocos, y));
    expect(cortes[0]).toBeLessThanOrEqual(60);
  });

  it("documento que cabe em uma página não tem cortes", () => {
    expect(calcularCortes(90, 100, branco)).toEqual([]);
  });
});
