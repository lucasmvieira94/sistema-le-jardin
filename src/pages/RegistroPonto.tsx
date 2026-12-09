import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, RefreshCw, UserRound, CheckCircle2 } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import BotoesRegistroPonto from '@/components/BotoesRegistroPonto';
import { useGeolocation } from '@/hooks/useGeolocation';
import { formatInTimeZone } from 'date-fns-tz';
import { useFuncionarioSession } from '@/hooks/useFuncionarioSession';
import { usePontoInteligente } from '@/hooks/usePontoInteligente';
import { pausasDoRegistro } from '@/utils/pontoInteligente';
import { encerrarPasse } from '@/utils/portalSessao';
import AvisosPendentesDialog from '@/components/avisos/AvisosPendentesDialog';

export default function RegistroPonto() {
  const location = useLocation();
  const navigate = useNavigate();
  useFuncionarioSession();
  const [agora, setAgora] = useState(new Date());
  const { latitude, longitude } = useGeolocation();
  const parametros = new URLSearchParams(location.search);
  const funcionarioId = parametros.get('funcionario_id');
  let sessao: { id: string; nome: string } | null = null;
  try { sessao = JSON.parse(sessionStorage.getItem('funcionario_session') ?? 'null'); } catch { /* sessão inválida: redirecionar */ }
  const idValido = !!funcionarioId && funcionarioId === sessao?.id;
  const funcionarioNome = sessao?.nome ?? '';
  const contexto = usePontoInteligente(idValido ? funcionarioId : null, agora);
  useEffect(() => {
    if (!idValido) navigate('/funcionario-access', { replace: true });
  }, [idValido, navigate]);
  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const registro = contexto.sugestao?.registro;
  const registros: { tipo: string; horario: string }[] = [];
  if (registro?.entrada) registros.push({ tipo: 'Entrada', horario: registro.entrada });
  for (const [i, pausa] of pausasDoRegistro(registro ?? null).entries()) {
    registros.push({ tipo: `Início do intervalo ${i + 1}`, horario: pausa.inicio });
    if (pausa.fim) registros.push({ tipo: `Retorno do intervalo ${i + 1}`, horario: pausa.fim });
  }
  if (registro?.saida) registros.push({ tipo: 'Saída', horario: registro.saida });

  const trocarUsuario = async () => {
    await encerrarPasse();
    sessionStorage.removeItem('funcionario_session');
    navigate('/funcionario-access', { replace: true });
  };
  if (!idValido || !funcionarioId) return null;

  return (
    <div className="min-h-screen bg-muted/40 text-foreground">
      <header className="border-b bg-background px-4 py-4">
        <div className="mx-auto max-w-xl flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={() => navigate('/funcionario-access')} className="gap-2 h-12">
            <ArrowLeft className="h-5 w-5" /> Meu acesso
          </Button>
          <span className="flex items-center gap-2 font-semibold"><Clock className="h-5 w-5 text-primary" /> Ponto Eletrônico</span>
        </div>
      </header>
      <main className="mx-auto max-w-xl px-4 py-6 sm:py-8 space-y-5">
        <section className="text-center space-y-3" aria-label="Seu horário de ponto">
          <p className="text-lg">Olá, <strong>{funcionarioNome.split(' ')[0]}</strong></p>
          <h1 className="text-2xl sm:text-3xl font-bold">Vamos registrar seu ponto</h1>
          <p className="text-muted-foreground capitalize">{formatInTimeZone(agora, 'America/Sao_Paulo', 'dd/MM/yyyy')} · Horário de Brasília</p>
          <p className="text-5xl sm:text-6xl font-bold tabular-nums tracking-tight text-primary">{formatInTimeZone(agora, 'America/Sao_Paulo', 'HH:mm:ss')}</p>
        </section>
        <section className="rounded-2xl bg-background border shadow-sm p-5 sm:p-6" aria-label="Registrar uma marcação">
          <BotoesRegistroPonto funcionarioId={funcionarioId} funcionarioNome={funcionarioNome} latitude={latitude} longitude={longitude} contexto={contexto} onRegistroRealizado={() => { void contexto.refetch(); }} />
        </section>
        {registros.length > 0 && (
          <section className="bg-background rounded-2xl border p-5" aria-label="Marcações registradas">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-semibold text-lg">Seus registros</h2>
                <p className="text-sm text-muted-foreground">Jornada de {registro?.data.split('-').reverse().join('/')}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => contexto.refetch()} disabled={contexto.isFetching} aria-label="Atualizar meus registros"><RefreshCw className={`h-5 w-5 ${contexto.isFetching ? 'animate-spin' : ''}`} /></Button>
            </div>
            <ol className="space-y-3">
              {registros.map((r, i) => <li key={i} className="flex items-center gap-3 rounded-xl bg-muted/40 px-4 py-3"><CheckCircle2 className="h-5 w-5 text-primary shrink-0" /><span className="flex-1">{r.tipo}</span><strong className="tabular-nums">{r.horario.slice(0,5)}</strong></li>)}
            </ol>
          </section>
        )}
        <Button variant="outline" className="w-full h-12 gap-2" onClick={trocarUsuario}><UserRound className="h-5 w-5" /> Trocar usuário</Button>
        <p className="text-center text-sm text-muted-foreground">Precisa de ajuda? Chame a supervisão ou o RH.</p>
      </main>
      <AvisosPendentesDialog funcionarioId={funcionarioId} />
    </div>
  );
}
