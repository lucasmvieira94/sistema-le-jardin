import { describe, it, expect, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { cpfValido, formatarCpf, corpoReciboAvulso } from "../reciboPDF";

describe("cobrança manual", () => {
  it("aceita CPF válido e rejeita inválido", () => {
    expect(cpfValido("529.982.247-25")).toBe(true);
    expect(cpfValido("529.982.247-24")).toBe(false);
    expect(cpfValido("111.111.111-11")).toBe(false);
  });
  it("texto do recibo traz nome e CPF do pagador", () => {
    const t = corpoReciboAvulso({ pagadorNome: "Ana Souza", pagadorCpf: "52998224725", descricao: "diária" }, 150, "2026-12-02", "pix");
    expect(formatarCpf("52998224725")).toBe("529.982.247-25");
    expect(t).toContain("Recebemos de Ana Souza, CPF 529.982.247-25");
    expect(t).toContain("referente a diária");
  });
});
