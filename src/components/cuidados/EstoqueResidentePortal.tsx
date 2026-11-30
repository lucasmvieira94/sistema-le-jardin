import { useEffect, useState } from "react";
import { Plus, Package, Trash2, BookPlus } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useResidentesPortal, type ItemEstoque } from "./CadastrarMedicamentoDialog";

const dataBR = (d: string | null) => (d ? d.slice(0, 10).split("-").reverse().join("/") : "");

/** Estoque de remédios de cada residente: consulta e entrada (soma ao que já existe). */
export default function EstoqueResidentePortal({ onAlterado }: { onAlterado: () => void }) {
  const { toast } = useToast();
  const residentes = useResidentesPortal(true);
  const [residente, setResidente] = useState("");
  const [itens, setItens] = useState<ItemEstoque[] | null>(null);
  const [f, setF] = useState({ nome: "", qtd: "", lote: "", validade: "" });
  const [salvando, setSalvando] = useState(false);
  const [remover, setRemover] = useState<ItemEstoque | null>(null);
  const [motivo, setMotivo] = useState("");
  // Catálogo da instituição: sugere nomes já usados para não redigitar remédios repetidos
  const [catalogo, setCatalogo] = useState<{ id: string; nome: string; dosagem: string | null; forma_farmaceutica: string | null }[]>([]);
  const [novoCat, setNovoCat] = useState<{ nome: string; dosagem: string; forma: string; principio: string } | null>(null);
  const carregarCatalogo = () => {
    supabase.rpc("portal_catalogo_medicamentos" as any).then(({ data }) => setCatalogo((data as any[]) ?? []));
  };
  useEffect(carregarCatalogo, []);

  /** Inclui no catálogo; se o nome já existir, reaproveita o mesmo item. */
  const salvarCatalogo = async () => {
    if (!novoCat) return;
    setSalvando(true);
    const { error } = await supabase.rpc("portal_catalogo_adicionar" as any, {
      p_nome: novoCat.nome, p_dosagem: novoCat.dosagem || null, p_forma: novoCat.forma || null, p_principio: novoCat.principio || null,
    });
    setSalvando(false);
    if (error) { toast({ title: "Não foi possível salvar no catálogo", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Medicamento salvo no catálogo" });
    setF((s) => ({ ...s, nome: novoCat.nome.trim() }));
    setNovoCat(null);
    carregarCatalogo();
  };

  /** Pede ao gestor a remoção; o remédio some do estoque até a decisão. */
  const pedirRemocao = async () => {
    if (!remover) return;
    setSalvando(true);
    const { error } = await supabase.rpc("portal_solicitar_remocao_estoque" as any, { p_estoque_id: remover.estoque_id, p_motivo: motivo });
    setSalvando(false);
    if (error) { toast({ title: "Não foi possível pedir a remoção", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Remoção enviada ao gestor", description: "O remédio fica fora do estoque até o gestor decidir." });
    setRemover(null); setMotivo("");
    carregar(); onAlterado();
  };

  const carregar = (id = residente) => {
    if (!id) return;
    supabase.rpc("portal_estoque_residente" as any, { p_residente_id: id }).then(({ data }) => setItens((data as ItemEstoque[]) ?? []));
  };
  useEffect(() => { setItens(null); carregar(); }, [residente]); // eslint-disable-line react-hooks/exhaustive-deps

  const salvar = async () => {
    setSalvando(true);
    const { error } = await supabase.rpc("portal_entrada_estoque_residente" as any, {
      p_residente_id: residente, p_nome: f.nome, p_quantidade: Number(f.qtd), p_lote: f.lote || null, p_validade: f.validade || null,
    });
    setSalvando(false);
    if (error) { toast({ title: "Não foi possível salvar", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Entrada registrada" });
    setF({ nome: "", qtd: "", lote: "", validade: "" });
    carregar(); onAlterado();
  };

  return (
    <div className="space-y-4">
      <Select value={residente} onValueChange={setResidente}>
        <SelectTrigger><SelectValue placeholder="Escolha o residente" /></SelectTrigger>
        <SelectContent>{residentes.map((r) => <SelectItem key={r.id} value={r.id}>{r.nome_completo}{r.quarto ? ` · Quarto ${r.quarto}` : ""}</SelectItem>)}</SelectContent>
      </Select>

      {residente && (<>
        <Card><CardContent className="space-y-3 p-4">
          <p className="text-sm font-semibold">Dar entrada no estoque</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <Label>Medicamento * <span className="font-normal text-muted-foreground">(escolha do catálogo ou digite)</span></Label>
                <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={() => setNovoCat({ nome: f.nome, dosagem: "", forma: "", principio: "" })}>
                  <BookPlus className="mr-1 h-4 w-4" />Novo no catálogo
                </Button>
              </div>
              <Input list="meds-estoque" value={f.nome} maxLength={120} onChange={(e) => setF((s) => ({ ...s, nome: e.target.value }))} placeholder="Ex.: Losartana 50mg" />
              <datalist id="meds-estoque">{catalogo.map((m) => <option key={m.id} value={m.nome}>{[m.dosagem, m.forma_farmaceutica].filter(Boolean).join(" · ")}</option>)}</datalist>
            </div>
            <div><Label>Quantidade (unidades) *</Label><Input type="number" min={1} inputMode="numeric" value={f.qtd} onChange={(e) => setF((s) => ({ ...s, qtd: e.target.value }))} /></div>
            <div><Label>Lote</Label><Input value={f.lote} maxLength={40} onChange={(e) => setF((s) => ({ ...s, lote: e.target.value }))} /></div>
            <div><Label>Validade</Label><Input type="date" value={f.validade} onChange={(e) => setF((s) => ({ ...s, validade: e.target.value }))} /></div>
          </div>
          <Button className="w-full sm:w-auto" disabled={salvando || f.nome.trim().length < 2 || !(Number(f.qtd) > 0)} onClick={salvar}>
            <Plus className="mr-1 h-4 w-4" />{salvando ? "Salvando..." : "Adicionar ao estoque"}
          </Button>
        </CardContent></Card>

        <div className="space-y-2">
          {itens?.length === 0 && <p className="text-sm text-muted-foreground">Nenhum remédio no estoque deste residente.</p>}
          {itens?.map((i) => (
            <div key={i.estoque_id} className="flex items-center gap-3 rounded-xl border bg-card p-3">
              <Package className="h-5 w-5 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{i.nome}</p>
                <p className="text-xs text-muted-foreground">{[i.lote && `Lote ${i.lote}`, i.validade && `Val. ${dataBR(i.validade)}`].filter(Boolean).join(" · ") || "—"}</p>
              </div>
              <div className="text-right">
                <p className={`text-lg font-bold ${Number(i.quantidade) <= 0 ? "text-destructive" : ""}`}>{Number(i.quantidade)}</p>
                {i.no_mapa && <Badge variant="outline" className="text-[10px]">No mapa</Badge>}
              </div>
              <Button variant="ghost" size="icon" aria-label={`Remover ${i.nome} do estoque`} onClick={() => { setMotivo(""); setRemover(i); }}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </>)}

      <Dialog open={!!novoCat} onOpenChange={(o) => !o && setNovoCat(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo medicamento no catálogo</DialogTitle>
            <DialogDescription>Fica disponível para todos os residentes na hora de dar entrada no estoque.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div><Label htmlFor="cat-nome">Nome *</Label><Input id="cat-nome" maxLength={120} value={novoCat?.nome ?? ""} onChange={(e) => setNovoCat((s) => s && { ...s, nome: e.target.value })} placeholder="Ex.: Losartana 50mg" /></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label htmlFor="cat-dos">Dosagem</Label><Input id="cat-dos" maxLength={60} value={novoCat?.dosagem ?? ""} onChange={(e) => setNovoCat((s) => s && { ...s, dosagem: e.target.value })} placeholder="50mg" /></div>
              <div><Label htmlFor="cat-forma">Forma</Label><Input id="cat-forma" maxLength={60} value={novoCat?.forma ?? ""} onChange={(e) => setNovoCat((s) => s && { ...s, forma: e.target.value })} placeholder="Comprimido" /></div>
            </div>
            <div><Label htmlFor="cat-pa">Princípio ativo</Label><Input id="cat-pa" maxLength={120} value={novoCat?.principio ?? ""} onChange={(e) => setNovoCat((s) => s && { ...s, principio: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNovoCat(null)}>Cancelar</Button>
            <Button disabled={salvando || (novoCat?.nome.trim().length ?? 0) < 2} onClick={salvarCatalogo}>{salvando ? "Salvando..." : "Salvar no catálogo"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!remover} onOpenChange={(o) => !o && setRemover(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remover {remover?.nome}?</DialogTitle>
            <DialogDescription>O remédio sai do estoque agora e o gestor decide se a remoção vale. Se ele recusar, o remédio volta com a mesma quantidade.</DialogDescription>
          </DialogHeader>
          <Label htmlFor="motivo-remocao">Por que remover? *</Label>
          <Textarea id="motivo-remocao" value={motivo} maxLength={500} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: remédio acabou e não será mais comprado" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemover(null)}>Cancelar</Button>
            <Button variant="destructive" disabled={salvando || motivo.trim().length < 10} onClick={pedirRemocao}>{salvando ? "Enviando..." : "Pedir remoção"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
