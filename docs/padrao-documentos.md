# Padrão visual dos documentos SenexCare

Todo documento PDF gerado pelo sistema segue o modelo do recibo de pagamento.
Use os helpers de `src/utils/padraoDocumentoPDF.ts`.

1. **Fonte sem serifa** (Helvetica no jsPDF; Arial/Helvetica no HTML) em todo o documento.
   A regra vale também para contratos, contratos temporários, distratos, aditivos,
   advertências, manifestos e vias finais assinadas, sem exceções por tipo jurídico.
   Use `FONTE_DOCUMENTO` e `FONTE_DOCUMENTO_HTML`; não reintroduza Times New Roman.
2. **Cabeçalho**: logo centralizada com respiro de 8 mm até o nome da empresa
   (`renderCabecalhoInstitucional`). CNPJ e endereço ficam em uma linha cada;
   a fonte diminui só o necessário para caber (`textoCentralizadoUmaLinha`).
   A cidade não é repetida quando já consta no endereço (`linhasInstitucionais`).
3. **Valores e demonstrativos** em tabela simples: cabeçalho sombreado, linhas
   zebradas, moldura fina e total em destaque (`iniciarTabelaPDF`). Nada de listas com linhas soltas.
4. **Texto corrido justificado** (`renderTextoJustificado`).
5. Quadros de destaque (ex.: "Valor recebido") têm respiro de ~8 mm até o texto seguinte.
6. Rodapé de assinatura/autenticidade SXCare inalterado (`rodapeDocumento.ts`), ocupando o menor número de páginas possível.

Exemplo:

```ts
let y = renderCabecalhoInstitucional(doc, { nome, cnpj, endereco, cidade, logo }, 18, 18);
y = renderTextoJustificado(doc, corpo, 18, y, largura);
const t = iniciarTabelaPDF(doc, "DEMONSTRATIVO", y, 18);
t.linha("Mensalidade", "R$ 4.500,00");
t.linha("Total", "R$ 4.500,00", true);
y = t.fechar();
```
