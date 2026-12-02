import { describe, expect, it } from "vitest";
import { linhasInstitucionais } from "../padraoDocumentoPDF";

describe("linhasInstitucionais", () => {
  it("omite a cidade quando já consta no endereço", () => {
    expect(linhasInstitucionais("00.000.000/0001-00", "Rua A, 10 - Centro, Aracaju - SE", "Aracaju - SE"))
      .toEqual(["CNPJ: 00.000.000/0001-00", "Rua A, 10 - Centro, Aracaju - SE"]);
  });
  it("mantém a cidade quando o endereço não a contém", () => {
    expect(linhasInstitucionais(null, "Rua A, 10", "Aracaju - SE")).toEqual(["Rua A, 10", "Aracaju - SE"]);
  });
});
