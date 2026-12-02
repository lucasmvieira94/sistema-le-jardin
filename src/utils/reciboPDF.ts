import jsPDF from "jspdf";
import { formatarData } from "./dateUtils";
import { supabase } from "@/integrations/supabase/client";
import QRCode from "qrcode";
import { alturaRodapePDF, carregarLogoRodape, renderRodapeDocumentoPDF } from "./rodapeDocumento";

export type ReciboPagamento = {
  residenteNome: string;
  residenteId?: string;
  mensalidadeId?: string;
  tenantId?: string | null;
  competencia: string; // YYYY-MM-DD
  dataVencimento: string;
  dataPagamento: string;
  valorMensalidade: number;
  valorExtras: number;
  valorDesconto: number;
  valorMulta?: number;
  valorJuros?: number;
  diasAtraso?: number;
  valorTotal: number;
  valorPago: number;
  formaPagamento: string | null;
  numeroRecibo: string;
  observacoes?: string | null;
  /** Cobrança manual (avulsa): pagador digitado, sem mensalidade nem residente vinculado. */
  avulso?: { pagadorNome: string; pagadorCpf: string; descricao: string };
};

/** Valida CPF pelos dígitos verificadores. */
export function cpfValido(cpf: string): boolean {
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const calc = (n: number) => {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(d[i]) * (n + 1 - i);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return calc(9) === Number(d[9]) && calc(10) === Number(d[10]);
}

export const formatarCpf = (cpf: string) =>
  cpf.replace(/\D/g, "").slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");

/** Texto do recibo de cobrança manual. */
export function corpoReciboAvulso(
  a: { pagadorNome: string; pagadorCpf: string; descricao: string },
  valor: number, dataPagamento: string, forma: string | null,
): string {
  return `Recebemos de ${a.pagadorNome.trim()}, CPF ${formatarCpf(a.pagadorCpf)}, a importância de ` +
    `${fmtBRL(valor)}, referente a ${a.descricao.trim()}, efetivamente paga em ${formatarData(dataPagamento)} ` +
    `por meio de ${(forma ?? "—").toUpperCase()}, dando plena, geral e irrevogável quitação do valor ora recebido.`;
}

const fmtBRL = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const competenciaLabel = (c: string) => {
  const [y, m] = c.split("-");
  const meses = [
    "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
    "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"
  ];
  return `${meses[Number(m) - 1]}/${y}`;
};

async function carregarLogoDataUrl(url: string): Promise<{ data: string; w: number; h: number } | null> {
  try {
    const resp = await fetch(url, { mode: "cors" });
    const blob = await resp.blob();
    const dataUrl: string = await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result as string);
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
    const dims = await new Promise<{ w: number; h: number }>((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => resolve({ w: 1, h: 1 });
      img.src = dataUrl;
    });
    return { data: dataUrl, w: dims.w, h: dims.h };
  } catch {
    return null;
  }
}

export type ReciboOpcoes = {
  /**
   * "base64" (padrão) apenas devolve o PDF, sem baixar.
   * "download" deve ser informado explicitamente em ações manuais.
   */
  entrega?: "download" | "base64";
};

export const deveBaixarRecibo = (opcoes: ReciboOpcoes = {}) =>
  opcoes.entrega === "download";

export type ReciboResultado = {
  base64: string;
  filename: string;
  documentoId: string;
  autenticidadeHash: string;
};

export type AssinaturaEmpresa = {
  nome: string;
  cargo: string | null;
  cpf: string | null;
};

type ConfiguracaoEmpresaRecibo = {
  nome_empresa?: string | null;
  cnpj?: string | null;
  endereco?: string | null;
  cidade?: string | null;
  logo_url?: string | null;
  assinatura_empresa_nome?: string | null;
  assinatura_empresa_cargo?: string | null;
  assinatura_empresa_cpf?: string | null;
  assinatura_empresa_base64?: string | null;
};

/**
 * Recibos oficiais exigem a identidade institucional cadastrada.
 * A assinatura é apresentada exclusivamente no rodapé digital, sem rubrica por imagem.
 */
export function obterAssinaturaEmpresa(
  empresa: ConfiguracaoEmpresaRecibo | null,
): AssinaturaEmpresa {
  const nome = empresa?.assinatura_empresa_nome?.trim();
  if (!nome) {
    throw new Error(
      "Configure a assinatura digital da empresa antes de emitir ou enviar recibos.",
    );
  }

  return {
    nome,
    cargo: empresa?.assinatura_empresa_cargo?.trim() || null,
    cpf: empresa?.assinatura_empresa_cpf?.trim() || null,
  };
}

export async function gerarReciboPDF(
  r: ReciboPagamento,
  opcoes: ReciboOpcoes = {}
): Promise<ReciboResultado> {
  const { data: empresa, error: empresaError } = await supabase
    .from("configuracoes_empresa")
    .select("nome_empresa, cnpj, endereco, cidade, logo_url, assinatura_empresa_nome, assinatura_empresa_cargo, assinatura_empresa_cpf")
    .limit(1)
    .maybeSingle();

  if (empresaError) {
    throw new Error(`Não foi possível carregar a assinatura da empresa: ${empresaError.message}`);
  }

  const assinatura = obterAssinaturaEmpresa(empresa);

  const nomeEmpresa = empresa?.nome_empresa ?? "Instituição";
  const cnpj = empresa?.cnpj ?? "";
  const endereco = empresa?.endereco ?? "";
  const cidade = empresa?.cidade ?? "";
  const telefone = "";
  const emailEmp = "";
  const logo = empresa?.logo_url ? await carregarLogoDataUrl(empresa.logo_url) : null;

  // ===== Dados do responsável financeiro do residente =====
  let resp: {
    nome?: string | null;
    cpf?: string | null;
    endereco?: string | null;
    telefone?: string | null;
    email?: string | null;
  } | null = null;
  let refContrato = "";
  if (r.residenteId) {
    const { data: residente } = await supabase
      .from("residentes")
      .select("responsavel_nome, responsavel_cpf, responsavel_endereco, responsavel_telefone, responsavel_email")
      .eq("id", r.residenteId)
      .maybeSingle();
    // Contrato mais recente do residente: referência da mensalidade no recibo.
    const { data: contrato } = await supabase
      .from("contratos_residentes")
      .select("numero_contrato, data_inicio_contrato")
      .eq("residente_id", r.residenteId)
      .order("data_inicio_contrato", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (contrato?.numero_contrato) {
      refContrato = `, conforme o Contrato de Prestação de Serviços nº ${contrato.numero_contrato}` +
        (contrato.data_inicio_contrato ? `, firmado em ${formatarData(contrato.data_inicio_contrato)}` : "");
    }
    if (residente) {
      resp = {
        nome: residente.responsavel_nome,
        cpf: residente.responsavel_cpf,
        endereco: residente.responsavel_endereco,
        telefone: residente.responsavel_telefone,
        email: residente.responsavel_email,
      };
    }
  }

  // ===== Lançamentos vinculados (extras / descontos / adicional natalino) =====
  type Lanc = { descricao: string; valor: number; tipo: string };
  let lancamentos: Lanc[] = [];
  if (r.mensalidadeId) {
    const { data: lancs } = await (supabase as any)
      .from("lancamentos_financeiros")
      .select("descricao, valor, tipo")
      .eq("mensalidade_id", r.mensalidadeId)
      .order("created_at", { ascending: true });
    lancamentos = (lancs ?? []) as Lanc[];
  }
  const labelTipo = (t: string) => {
    switch (t) {
      case "extra": return "Extra";
      case "servico_terceiros": return "Serviço de terceiros";
      case "adicional_natalino": return "Adicional natalino";
      case "desconto": return "Desconto";
      default: return t;
    }
  };

  // ===== Registra o documento e gera o código de autenticidade (hash + QR) =====
  // Dados canônicos que serão hasheados — qualquer alteração invalida o hash.
  const dadosEstruturais = {
    numero_recibo: r.numeroRecibo,
    residente_id: r.residenteId ?? null,
    residente_nome: r.residenteNome,
    competencia: r.competencia,
    data_vencimento: r.dataVencimento,
    data_pagamento: r.dataPagamento,
    valor_mensalidade: r.valorMensalidade,
    valor_extras: r.valorExtras,
    valor_desconto: r.valorDesconto,
    valor_total: r.valorTotal,
    valor_pago: r.valorPago,
    forma_pagamento: r.formaPagamento ?? null,
    observacoes: r.observacoes ?? null,
    responsavel_nome: r.avulso ? r.avulso.pagadorNome.trim() : resp?.nome ?? null,
    responsavel_cpf: r.avulso ? formatarCpf(r.avulso.pagadorCpf) : resp?.cpf ?? null,
    cobranca_manual: r.avulso ? { descricao: r.avulso.descricao.trim() } : null,
    assinatura_eletronica: {
      nome: assinatura.nome,
      cargo: assinatura.cargo,
      cpf: assinatura.cpf,
      base_legal: "MP 2.200-2/2001, art. 10, §2º; Lei 14.063/2020",
    },
    lancamentos: lancamentos.map((l) => ({
      tipo: l.tipo,
      descricao: l.descricao,
      valor: Number(l.valor),
    })),
  };

  let autenticidade: { id: string; documentoId: string; hash: string; urlVerificacao: string; qrDataUrl: string } | null = null;
  try {
    const { data: regData, error: regErr } = await supabase.functions.invoke(
      "registrar-documento",
      {
        body: {
          tipo: "recibo_pagamento",
          referencia_id: r.mensalidadeId ?? null,
          referencia_tabela: r.mensalidadeId ? "mensalidades_residentes" : null,
          numero_documento: r.numeroRecibo,
          titular_nome: r.avulso ? r.avulso.pagadorNome.trim() : r.residenteNome,
          dados_estruturais: dadosEstruturais,
          tenant_id: r.tenantId ?? null,
        },
      }
    );
    if (!regErr && regData?.id && regData?.codigo_verificador && regData?.hash) {
      const origin = "https://senexcare.app";
      const hash = String(regData.hash).toUpperCase();
      const codigoVerificador = String(regData.codigo_verificador);
      const urlVerificacao = `${origin}/verificar-documento?id=${encodeURIComponent(
        codigoVerificador
      )}&hash=${encodeURIComponent(hash)}`;
      const qrDataUrl = await QRCode.toDataURL(urlVerificacao, {
        width: 220,
        margin: 1,
        errorCorrectionLevel: "M",
      });
      // O código público pertence ao rodapé; o envio consulta o UUID do registro.
      autenticidade = { id: codigoVerificador, documentoId: String(regData.id), hash, urlVerificacao, qrDataUrl };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "falha desconhecida";
    throw new Error(`Não foi possível autenticar o recibo: ${message}`);
  }

  if (!autenticidade) {
    throw new Error("Não foi possível autenticar o recibo. Tente novamente antes de enviá-lo.");
  }

  const doc = new jsPDF({ unit: "mm", format: "a4" });

  // Metadados PDF/A-like — alinhado aos contratos e advertências.
  try {
    doc.setDocumentProperties({
      title: `Recibo de Pagamento ${r.numeroRecibo}`,
      subject: "Recibo de pagamento de mensalidade",
      author: nomeEmpresa,
      creator: nomeEmpresa,
      keywords: `recibo,pagamento,${r.numeroRecibo}`,
    });
  } catch {}

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 18;
  let y = margin;

  // ===== Cabeçalho com logo =====
  if (logo) {
    const maxH = 16;
    const ratio = logo.w / logo.h;
    const h = maxH;
    const w = h * ratio;
    try {
      doc.addImage(logo.data, "PNG", (pageW - w) / 2, y, w, h);
    } catch {
      try { doc.addImage(logo.data, "JPEG", (pageW - w) / 2, y, w, h); } catch {}
    }
    y += maxH + 8;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(nomeEmpresa.toUpperCase(), pageW / 2, y, { align: "center" });
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const linhaInst: string[] = [];
  if (cnpj) linhaInst.push(`CNPJ: ${cnpj}`);
  if (endereco) linhaInst.push(endereco);
  // A cidade só entra quando ainda não aparece no endereço (evita duplicar).
  const norm = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const cidadeBase = cidade ? norm(cidade.split(/[-\/,]/)[0].trim()) : "";
  if (cidade && !(endereco && cidadeBase && norm(endereco).includes(cidadeBase))) linhaInst.push(cidade);
  // Cada linha reduz a fonte (até 7pt) para caber inteira na largura útil.
  linhaInst.forEach((t) => {
    let fs = 9.5;
    doc.setFontSize(fs);
    while (fs > 7 && doc.getTextWidth(t) > pageW - margin * 2) { fs -= 0.25; doc.setFontSize(fs); }
    doc.text(t, pageW / 2, y, { align: "center" });
    y += 4.2;
  });
  doc.setFontSize(10);
  if (telefone || emailEmp) {
    doc.text([telefone, emailEmp].filter(Boolean).join("  •  "), pageW / 2, y, { align: "center" });
    y += 4.5;
  }

  y += 3;
  doc.setDrawColor(120);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageW - margin, y);
  y += 6;

  // ===== Título =====
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("RECIBO DE PAGAMENTO", pageW / 2, y, { align: "center" });
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Nº ${r.numeroRecibo}`, pageW / 2, y, { align: "center" });
  y += 6;

  // ===== Caixa de valor em destaque =====
  doc.setDrawColor(60);
  doc.setFillColor(245, 245, 245);
  doc.roundedRect(margin, y, pageW - margin * 2, 14, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("VALOR RECEBIDO", margin + 4, y + 6);
  doc.setFontSize(14);
  doc.text(fmtBRL(r.valorPago), pageW - margin - 4, y + 9, { align: "right" });
  y += 22; // respiro maior entre o quadro de valor e o texto

  // Corpo
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  const pagador = resp?.nome
    ? `${resp.nome}${resp.cpf ? `, CPF ${resp.cpf}` : ""}, responsável financeiro de ${r.residenteNome}`
    : `${r.residenteNome} (ou de seu responsável financeiro)`;
  const corpo = r.avulso
    ? corpoReciboAvulso(r.avulso, r.valorPago, r.dataPagamento, r.formaPagamento)
    : `Recebemos de ${pagador} a importância de ` +
    `${fmtBRL(r.valorPago)}, referente à mensalidade da competência ` +
    `${competenciaLabel(r.competencia)}${refContrato}, com vencimento em ${formatarData(r.dataVencimento)}, ` +
    `efetivamente paga em ${formatarData(r.dataPagamento)} por meio de ` +
    `${(r.formaPagamento ?? "—").toUpperCase()}, dando plena, geral e irrevogável quitação ` +
    `do valor ora recebido.`;
  const linhas = doc.splitTextToSize(corpo, pageW - margin * 2);
  const larguraCorpo = pageW - margin * 2;
  doc.text(linhas, margin, y, { align: "justify", maxWidth: larguraCorpo, lineHeightFactor: 1.35 });
  y += linhas.length * 5.4 + 6;

  // Demonstrativo — tabela simples: cabeçalho sombreado, linhas zebradas
  // e moldura fina; o total fica destacado ao final.
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("DEMONSTRATIVO", margin, y);
  y += 3;
  const tabW = pageW - margin * 2;
  const rowH = 7;
  const tabTopo = y;
  doc.setFillColor(232, 238, 236);
  doc.rect(margin, y, tabW, rowH, "F");
  doc.setFontSize(9);
  doc.setTextColor(70);
  doc.text("DESCRIÇÃO", margin + 3, y + 4.7);
  doc.text("VALOR", pageW - margin - 3, y + 4.7, { align: "right" });
  doc.setTextColor(0);
  y += rowH;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  let zebra = false;

  const linha = (label: string, valor: number, bold = false) => {
    if (bold) {
      doc.setFillColor(245, 247, 246);
      doc.rect(margin, y, tabW, rowH, "F");
      doc.setDrawColor(200);
      doc.setLineWidth(0.2);
      doc.line(margin, y, pageW - margin, y);
      doc.setFont("helvetica", "bold");
    } else if (zebra) {
      doc.setFillColor(250, 250, 250);
      doc.rect(margin, y, tabW, rowH, "F");
    }
    zebra = !zebra;
    const txt = doc.splitTextToSize(label, tabW - 45)[0] ?? label;
    doc.text(txt, margin + 3, y + 4.7);
    doc.text(fmtBRL(valor), pageW - margin - 3, y + 4.7, { align: "right" });
    if (bold) doc.setFont("helvetica", "normal");
    y += rowH;
  };

  linha(r.avulso ? r.avulso.descricao.trim() : "Mensalidade", r.valorMensalidade);
  // Detalha cada lançamento vinculado (extras, serviços de terceiros, adicional natalino).
  const acrescimos = lancamentos.filter((l) =>
    ["extra", "servico_terceiros", "adicional_natalino"].includes(l.tipo)
  );
  const descontos = lancamentos.filter((l) => l.tipo === "desconto");
  if (acrescimos.length > 0) {
    acrescimos.forEach((l) => {
      linha(`${labelTipo(l.tipo)} — ${l.descricao}`, Number(l.valor));
    });
  } else if (r.valorExtras > 0) {
    // Fallback: recibo gerado sem detalhamento individual disponível.
    linha("Extras / Serviços", r.valorExtras);
  }
  if (descontos.length > 0) {
    descontos.forEach((l) => {
      linha(`Desconto — ${l.descricao}`, -Number(l.valor));
    });
  } else if (r.valorDesconto > 0) {
    linha("Descontos", -r.valorDesconto);
  }
  // Multa por atraso e juros de mora — discriminados quando aplicáveis.
  if (r.valorMulta && r.valorMulta > 0) {
    linha("Multa por atraso", r.valorMulta);
  }
  if (r.valorJuros && r.valorJuros > 0) {
    const sufixo = r.diasAtraso ? ` (${r.diasAtraso} dia${r.diasAtraso > 1 ? "s" : ""})` : "";
    linha(`Juros de mora${sufixo}`, r.valorJuros);
  }
  linha(r.avulso ? "Total" : "Total da fatura", r.valorTotal, true);
  linha("Valor pago neste recibo", r.valorPago, true);
  const saldo = r.valorTotal - r.valorPago;
  if (saldo > 0.01) {
    doc.setTextColor(180, 0, 0);
    linha("Saldo em aberto", saldo, true);
    doc.setTextColor(0);
  }
  // Moldura da tabela
  doc.setDrawColor(200);
  doc.setLineWidth(0.25);
  doc.roundedRect(margin, tabTopo, tabW, y - tabTopo, 1.2, 1.2, "S");
  y += 2;

  if (r.observacoes) {
    y += 4;
    doc.setFont("helvetica", "bold");
    doc.text("OBSERVAÇÕES", margin, y); y += 2;
    doc.setDrawColor(180);
    doc.line(margin, y, pageW - margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    const obs = doc.splitTextToSize(r.observacoes, pageW - margin * 2);
    doc.text(obs, margin, y);
    y += obs.length * 5.5;
  }

  // Local e data — usa a altura REAL do rodapé de assinatura para decidir a
  // quebra; só cria nova página quando a data realmente não cabe na atual.
  const assinaturaRodape = {
    nome: assinatura.nome,
    papel: assinatura.cargo || `Representante de ${nomeEmpresa}`,
    assinadoEm: new Date().toISOString(),
  };
  const limite = pageH - alturaRodapePDF(doc, assinaturaRodape, margin) - 4;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  if (y + 12 <= limite) y += 12;
  else if (y + 6 <= limite) y = limite;
  else { doc.addPage(); y = 24; }
  const localData = `${cidade || "_______________"}, ${formatarData(r.dataPagamento)}.`;
  doc.text(localData, pageW / 2, y, { align: "center" });

  // ===== Rodapé de autenticidade (hash + QR) =====
  if (autenticidade) {
    await carregarLogoRodape();
    renderRodapeDocumentoPDF(doc, autenticidade, margin, assinaturaRodape);
  }

  // Restringe edição/anotação (PDF/A-like), igual aos demais documentos.
  try {
    (doc as any).setEncryption?.(
      "",
      "",
      ["print"],
      128
    );
  } catch {}

  const filename = `recibo-${r.numeroRecibo}.pdf`;
  // base64 puro (sem o prefixo data:application/pdf;base64,)
  const base64 = doc.output("datauristring").split(",")[1] ?? "";

  if (deveBaixarRecibo(opcoes)) {
    doc.save(filename);
  }

  return {
    base64,
    filename,
    documentoId: autenticidade.documentoId,
    autenticidadeHash: autenticidade.hash,
  };
}