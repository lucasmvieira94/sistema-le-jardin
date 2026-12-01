import { supabase } from '@/integrations/supabase/client';

/** Obtém a mesma via privada que foi anexada ao e-mail, sem reconstruir o documento. */
export async function prepararViaFinal(envelopeId: string, titulo: string, token?: string) {
  // Chamada direta: o cliente de funções lê `application/pdf` como texto e corrompe o arquivo.
  const nome = token ? 'assinatura-publica' : 'assinatura-envelope';
  const { data: sessao } = await supabase.auth.getSession();
  const chave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
  const resposta = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${nome}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: chave, Authorization: `Bearer ${sessao.session?.access_token ?? chave}` },
    body: JSON.stringify(token ? { action: 'baixar_final', token } : { action: 'baixar_final', envelope_id: envelopeId }),
  });
  if (!resposta.ok) {
    const detalhe = await resposta.json().catch(() => null);
    throw new Error(detalhe?.error ?? `Falha ao baixar (HTTP ${resposta.status}).`);
  }
  const bytes = await resposta.arrayBuffer();
  if (!bytes.byteLength || !resposta.headers.get('content-type')?.includes('application/pdf')) throw new Error('O serviço não retornou um PDF válido.');
  const data = new Blob([bytes], { type: 'application/pdf' });
  const filename = `${titulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 90) || 'documento'}_assinado.pdf`;
  return { blob: data, filename };
}

/** Chamado diretamente pelo botão, mantendo o gesto necessário para Safari/iOS. */
export async function salvarViaFinal(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: 'application/pdf' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; }
    catch (error) { if (error instanceof DOMException && error.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}