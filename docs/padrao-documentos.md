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
6. Rodapé único de assinatura/autenticidade SXCare (`rodapeDocumento.ts`), com um QR Code e um espaço de assinatura. Todas as assinaturas feitas atualizam esse mesmo espaço; não adicionar outro bloco de assinatura ou QR.

Exemplo:

```ts
let y = renderCabecalhoInstitucional(doc, { nome, cnpj, endereco, cidade, logo }, 18, 18);
y = renderTextoJustificado(doc, corpo, 18, y, largura);
const t = iniciarTabelaPDF(doc, "DEMONSTRATIVO", y, 18);
t.linha("Mensalidade", "R$ 4.500,00");
t.linha("Total", "R$ 4.500,00", true);
y = t.fechar();
```

## Identidade visual Le Jardin (03/12/2026)

- Cabeçalho: logomarca horizontal oficial (`public/marca-horizontal.png`, extraída do material da marca) via `renderCabecalhoInstitucional`/`urlMarca("horizontal")`; divisor na cor da marca (#008037).
- Documentos sem logo recebem o emblema da flor como marca d'água (opacidade 6%), aplicada por `certificarPDF` antes do hash — faz parte do conteúdo certificado.
- Downloads HTML→PDF (contrato, distrato) usam `renderHtmlEmPaginasA4`: o corte de página cai sempre numa faixa branca, nunca no meio de uma linha, imagem ou bloco de assinatura.
- Janelas de impressão usam URLs absolutas para imagens e `imprimirQuandoPronto`, que espera logos e QR Codes antes de imprimir.
- O rodapé de certificação só vai para página nova quando não cabe (`alturaRodapePDF`).

- A marca SenexCare fica somente nas telas, ícone e favicon do sistema. `public/marca-*.png` é exclusivo da marca do residencial; não substituir esses arquivos ao alterar a marca do sistema.
- Vias assinadas removem o rodapé HTML de autenticidade anterior antes de aplicar o rodapé único assinado; preservar o hash do conteúdo original e vias finais já armazenadas.

## Intercorrências de Saúde
Relatório completo e resumo hospitalar usam a marca Le Jardin e o rodapé SXCare compartilhado, com um QR e as assinaturas no mesmo espaço. Imagens são incorporadas à janela de impressão. SHA-256 valida o conteúdo canônico congelado no servidor (não o arquivo impresso); a página pública exibe só protocolo, iniciais e profissionais. Resumo é ajustado a uma página A4 sem cortar conteúdo; se a redução ficar ilegível, gerar o relatório completo.
