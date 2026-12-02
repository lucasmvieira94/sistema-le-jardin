import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { FilePlus2, Loader2 } from "lucide-react";
import { cpfValido, formatarCpf, gerarReciboPDF } from "@/utils/reciboPDF";

/** Cobrança manual: nome + CPF digitados geram um recibo certificado (sem mensalidade vinculada). */
export default function CobrancaManualDialog({ tenantId }: { tenantId?: string | null }) {
  const { toast } = useToast();
  const hoje = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [data, setData] = useState(hoje);
  const [forma, setForma] = useState("pix");
  const [gerando, setGerando] = useState(false);

  const gerar = async () => {
    const v = Number(valor.replace(",", "."));
    if (nome.trim().length < 3) return toast({ title: "Informe o nome do pagador", variant: "destructive" });
    if (!cpfValido(cpf)) return toast({ title: "CPF inválido", variant: "destructive" });
    if (descricao.trim().length < 3) return toast({ title: "Informe a que se refere a cobrança", variant: "destructive" });
    if (!(v > 0)) return toast({ title: "Informe um valor maior que zero", variant: "destructive" });
    setGerando(true);
    try {
      const numero = `AV-${data.replace(/-/g, "")}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      await gerarReciboPDF({
        residenteNome: nome.trim(),
        tenantId,
        competencia: data,
        dataVencimento: data,
        dataPagamento: data,
        valorMensalidade: v,
        valorExtras: 0,
        valorDesconto: 0,
        valorTotal: v,
        valorPago: v,
        formaPagamento: forma,
        numeroRecibo: numero,
        avulso: { pagadorNome: nome, pagadorCpf: cpf, descricao },
      }, { entrega: "download" });
      toast({ title: "Recibo gerado", description: `Nº ${numero}` });
      setOpen(false);
      setNome(""); setCpf(""); setDescricao(""); setValor(""); setData(hoje);
    } catch (e: any) {
      toast({ title: "Falha ao gerar recibo", description: e?.message ?? String(e), variant: "destructive" });
    } finally {
      setGerando(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline"><FilePlus2 className="h-4 w-4 mr-1" /> Cobrança manual</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Cobrança manual</DialogTitle>
          <DialogDescription>Gera um recibo com certificado de autenticidade para qualquer pagador.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div><Label htmlFor="cm-nome">Nome do pagador</Label>
            <Input id="cm-nome" value={nome} maxLength={120} onChange={(e) => setNome(e.target.value)} /></div>
          <div><Label htmlFor="cm-cpf">CPF</Label>
            <Input id="cm-cpf" inputMode="numeric" value={cpf} placeholder="000.000.000-00"
              onChange={(e) => setCpf(formatarCpf(e.target.value))} /></div>
          <div><Label htmlFor="cm-desc">Referente a</Label>
            <Input id="cm-desc" value={descricao} maxLength={80} placeholder="Ex.: diária de hospedagem"
              onChange={(e) => setDescricao(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label htmlFor="cm-valor">Valor (R$)</Label>
              <Input id="cm-valor" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} /></div>
            <div><Label htmlFor="cm-data">Data do pagamento</Label>
              <Input id="cm-data" type="date" value={data} max={hoje} onChange={(e) => setData(e.target.value)} /></div>
          </div>
          <div><Label>Forma de pagamento</Label>
            <Select value={forma} onValueChange={setForma}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pix">PIX</SelectItem>
                <SelectItem value="dinheiro">Dinheiro</SelectItem>
                <SelectItem value="transferencia">Transferência</SelectItem>
                <SelectItem value="boleto">Boleto</SelectItem>
                <SelectItem value="cartao">Cartão</SelectItem>
              </SelectContent>
            </Select></div>
        </div>
        <DialogFooter>
          <Button onClick={gerar} disabled={gerando}>
            {gerando && <Loader2 className="h-4 w-4 mr-1 animate-spin" />} Gerar recibo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
