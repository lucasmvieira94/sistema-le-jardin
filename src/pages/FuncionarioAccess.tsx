import React, { useState, useEffect } from "react";
import { KeyRound, Bell, PenLine, ShieldAlert, Fingerprint, HeartHandshake, Briefcase, FileText, LayoutDashboard, Users, LogOut, CalendarRange, FileHeart, Clock, User, Shield, Thermometer, Baby, CalendarDays, MessageSquareHeart, Eye, FileSearch, AlertTriangle, Trophy, Pill, Syringe, Receipt } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { usePontoInteligente } from "@/hooks/usePontoInteligente";
import { frentesDoColaborador } from "@/utils/pontoInteligente";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CodigoFuncionarioInput from "@/components/CodigoFuncionarioInput";
import { formatInTimeZone } from "date-fns-tz";
import { supabase } from "@/integrations/supabase/client";
import careLogo from "@/assets/marca-senex-claro.png";
import PainelLembretes from "@/components/lembretes/PainelLembretes";
import ValidacaoBiometricaDialog from "@/components/biometria/ValidacaoBiometricaDialog";
import AvisosPendentesDialog from "@/components/avisos/AvisosPendentesDialog";
import { toast } from "@/components/ui/use-toast";
import { FileSignature, ScanFace } from "lucide-react";
import AutoCadastroBiometriaDialog from "@/components/biometria/AutoCadastroBiometriaDialog";
import { useBiometriaStatus } from "@/hooks/useBiometriaFuncionario";
import { useDocumentosFuncionario } from "@/hooks/useDocumentosFuncionario";
import { temPasseValido, encerrarPasse } from "@/utils/portalSessao";

const SESSION_KEY = 'funcionario_session';
const SESSION_DURATION = 2 * 60 * 60 * 1000; // 2 horas em ms

type FeatureColor = 'green' | 'red' | 'blue' | 'teal' | 'emerald' | 'yellow' | 'cyan' | 'purple' | 'orange' | 'pink' | 'amber' | 'indigo';

const COLOR_MAP: Record<FeatureColor, { bgSoft: string; icon: string; title: string; button: string; hoverBorder: string }> = {
  green:   { bgSoft: 'bg-green-100',   icon: 'text-green-700',   title: 'text-green-800',   button: 'bg-green-700 hover:bg-green-800',     hoverBorder: 'hover:border-green-400' },
  red:     { bgSoft: 'bg-red-100',     icon: 'text-red-700',     title: 'text-red-800',     button: 'bg-red-700 hover:bg-red-800',         hoverBorder: 'hover:border-red-400' },
  blue:    { bgSoft: 'bg-blue-100',    icon: 'text-blue-700',    title: 'text-blue-800',    button: 'bg-blue-700 hover:bg-blue-800',       hoverBorder: 'hover:border-blue-400' },
  teal:    { bgSoft: 'bg-teal-100',    icon: 'text-teal-700',    title: 'text-teal-800',    button: 'bg-teal-700 hover:bg-teal-800',       hoverBorder: 'hover:border-teal-400' },
  emerald: { bgSoft: 'bg-emerald-100', icon: 'text-emerald-700', title: 'text-emerald-800', button: 'bg-emerald-700 hover:bg-emerald-800', hoverBorder: 'hover:border-emerald-400' },
  yellow:  { bgSoft: 'bg-yellow-100',  icon: 'text-yellow-700',  title: 'text-yellow-800',  button: 'bg-yellow-600 hover:bg-yellow-700',   hoverBorder: 'hover:border-yellow-400' },
  cyan:    { bgSoft: 'bg-cyan-100',    icon: 'text-cyan-700',    title: 'text-cyan-800',    button: 'bg-cyan-700 hover:bg-cyan-800',       hoverBorder: 'hover:border-cyan-400' },
  purple:  { bgSoft: 'bg-purple-100',  icon: 'text-purple-700',  title: 'text-purple-800',  button: 'bg-purple-700 hover:bg-purple-800',   hoverBorder: 'hover:border-purple-400' },
  orange:  { bgSoft: 'bg-orange-100',  icon: 'text-orange-700',  title: 'text-orange-800',  button: 'bg-orange-700 hover:bg-orange-800',   hoverBorder: 'hover:border-orange-400' },
  pink:    { bgSoft: 'bg-pink-100',    icon: 'text-pink-700',    title: 'text-pink-800',    button: 'bg-pink-700 hover:bg-pink-800',       hoverBorder: 'hover:border-pink-400' },
  amber:   { bgSoft: 'bg-amber-100',   icon: 'text-amber-700',   title: 'text-amber-800',   button: 'bg-amber-700 hover:bg-amber-800',     hoverBorder: 'hover:border-amber-400' },
  indigo:  { bgSoft: 'bg-indigo-100',  icon: 'text-indigo-700',  title: 'text-indigo-800',  button: 'bg-indigo-700 hover:bg-indigo-800',   hoverBorder: 'hover:border-indigo-400' },
};

interface FeatureCardProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: FeatureColor;
  buttonLabel: string;
  onClick: () => void;
  featured?: boolean;
}

/** Bloco grande e direto: ícone + título curto, pensado para quem tem pouca prática. */
function FeatureCard({ title, description, icon: Icon, buttonLabel, onClick, featured }: FeatureCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${buttonLabel}: ${title}`}
      title={description}
      className={`w-full rounded-3xl p-5 flex flex-col items-center justify-center gap-3 min-h-[9.5rem] transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-senex-light ${featured ? 'bg-senex-light text-senex-deep shadow-lg' : 'bg-senex-soft text-senex-light border border-senex-light/20'}`}
    >
      <Icon className="w-12 h-12" />
      <span className="text-xl font-bold leading-tight text-center">{title}</span>
    </button>
  );
}

interface FuncionarioSession {
  id: string;
  nome: string;
  registraPonto: boolean;
  acessoSupervisor: boolean;
  timestamp: number;
}

function saveSession(session: FuncionarioSession) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function loadSession(): FuncionarioSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session: FuncionarioSession = JSON.parse(raw);
    // Sessões antigas (sem passe do servidor) exigem novo PIN
    if (Date.now() - session.timestamp > SESSION_DURATION || !temPasseValido()) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
  void encerrarPasse();
}

export default function FuncionarioAccess() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [avaliarEntrada, setAvaliarEntrada] = useState(false);
  const [funcionarioId, setFuncionarioId] = useState<string | null>(() => loadSession()?.id ?? null);
  const [funcionarioNome, setFuncionarioNome] = useState<string>(() => loadSession()?.nome ?? '');
  const [funcionarioRegistraPonto, setFuncionarioRegistraPonto] = useState<boolean>(() => loadSession()?.registraPonto ?? true);
  const [funcionarioAcessoSupervisor, setFuncionarioAcessoSupervisor] = useState<boolean>(() => loadSession()?.acessoSupervisor ?? false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [companyName, setCompanyName] = useState<string>('Sistema de Gestão');
  // Estado para validação biométrica após PIN
  const [pendingBiometria, setPendingBiometria] = useState<null | {
    id: string;
    nome: string;
    registraPonto: boolean;
    acessoSupervisor: boolean;
    biometriaFacial: number[];
  }>(null);
  const [biometriaOpen, setBiometriaOpen] = useState(false);
  const { data: documentosFuncionario = [] } = useDocumentosFuncionario(funcionarioId);
  const docsPendentes = documentosFuncionario.filter((d) => d.status === "pendente").length;
  const { data: bioStatus, refetch: recarregarBioStatus } = useBiometriaStatus(funcionarioId);
  const [autoCadastroOpen, setAutoCadastroOpen] = useState(false);
  // Módulos liberados pelo cargo do funcionário (null = carregando)
  const [modulos, setModulos] = useState<string[] | null>(null);
  useEffect(() => {
    if (!funcionarioId) { setModulos(null); return; }
    supabase.rpc('modulos_funcionario' as any, { _funcionario_id: funcionarioId }).then(({ data, error }) => {
      setModulos(error ? [] : ((data as string[] | null) ?? []));
    });
  }, [funcionarioId]);
  const pode = (id: string) => !!modulos?.includes(id);
  const frentes = frentesDoColaborador(modulos ?? [], funcionarioRegistraPonto);
  const ponto = usePontoInteligente(funcionarioId, currentTime, frentes.ponto);
  const mostrarRH = searchParams.get('frente') === 'rh';
  // Só direciona após um novo PIN/biometria. Voltar ao menu nunca cria um ciclo.
  useEffect(() => {
    if (!avaliarEntrada || modulos === null) return;
    if (!frentes.ponto || ponto.isError) { setAvaliarEntrada(false); return; }
    if (!ponto.sugestao) return;
    setAvaliarEntrada(false);
    if (ponto.sugestao.abrirAutomaticamente) {
      navigate(`/registro-ponto?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
    }
  }, [avaliarEntrada, modulos, frentes.ponto, ponto.isError, ponto.sugestao, funcionarioId, funcionarioNome, navigate]);

  // Auto-expire session every minute
  useEffect(() => {
    const checkExpiry = setInterval(() => {
      const session = loadSession();
      if (!session && funcionarioId) {
        // Session expired
        setFuncionarioId(null);
        setFuncionarioNome('');
        setFuncionarioRegistraPonto(true);
        setFuncionarioAcessoSupervisor(false);
      }
    }, 60 * 1000); // check every minute
    return () => clearInterval(checkExpiry);
  }, [funcionarioId]);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch company configuration
  useEffect(() => {
    const fetchCompanyConfig = async () => {
      try {
        const { data, error } = await supabase
          .from('configuracoes_empresa')
          .select('nome_empresa')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) {
          console.error('Erro ao buscar configurações da empresa:', error);
          return;
        }

        if (data) {
          setCompanyName(data.nome_empresa || 'Sistema de Gestão');
        }
      } catch (error) {
        console.error('Erro ao buscar configurações:', error);
      }
    };

    fetchCompanyConfig();
  }, []);

  const handleFuncionarioValidado = (
    id: string,
    nome: string,
    acesso?: {
      registraPonto: boolean;
      acessoSupervisor: boolean;
      exigirBiometria: boolean;
      biometriaFacial: number[] | null;
    },
  ) => {
    const registraPonto = acesso?.registraPonto ?? true;
    const acessoSupervisor = acesso?.acessoSupervisor ?? false;
    const biometriaFacial = acesso?.biometriaFacial ?? null;
    const temBiometria = !!biometriaFacial && (acesso?.exigirBiometria ?? true);

    // Se possui biometria cadastrada, exige validação facial antes de liberar a sessão
    if (temBiometria) {
      setPendingBiometria({ id, nome, registraPonto, acessoSupervisor, biometriaFacial });
      setBiometriaOpen(true);
      return;
    }

    // Sem biometria cadastrada — libera direto (compatibilidade)
    setModulos(null);
    setAvaliarEntrada(true);
    setFuncionarioId(id);
    setFuncionarioNome(nome);
    setFuncionarioRegistraPonto(registraPonto);
    setFuncionarioAcessoSupervisor(acessoSupervisor);
    saveSession({
      id,
      nome,
      registraPonto,
      acessoSupervisor,
      timestamp: Date.now(),
    });
  };

  const concluirLoginAposBiometria = () => {
    if (!pendingBiometria) return;
    const { id, nome, registraPonto, acessoSupervisor } = pendingBiometria;
    setModulos(null);
    setAvaliarEntrada(true);
    setFuncionarioId(id);
    setFuncionarioNome(nome);
    setFuncionarioRegistraPonto(registraPonto);
    setFuncionarioAcessoSupervisor(acessoSupervisor);
    saveSession({ id, nome, registraPonto, acessoSupervisor, timestamp: Date.now() });
    setPendingBiometria(null);
  };

  const cancelarLogin = () => {
    setPendingBiometria(null);
    toast({
      variant: 'destructive',
      title: 'Acesso negado',
      description: 'Validação biométrica é obrigatória para este funcionário.',
    });
  };

  const handleLogout = () => {
    setAvaliarEntrada(false);
    setModulos(null);
    clearSession();
    setFuncionarioId(null);
    setFuncionarioNome('');
    setFuncionarioRegistraPonto(true);
    setFuncionarioAcessoSupervisor(false);
  };

  const navigateToRegistroPonto = () => {
    navigate(`/registro-ponto?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToProntuario = () => {
    navigate(`/prontuario?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToTemperatura = () => {
    navigate(`/temperatura-medicamentos?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToFraldas = () => {
    navigate(`/controle-fraldas-publico?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToMinhaEscala = () => {
    navigate(`/minha-escala?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToFeedback = () => {
    navigate(`/feedback-sistema?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToSupervisor = () => {
    navigate(`/supervisor-prontuarios?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToMeusProntuarios = () => {
    navigate(`/meus-prontuarios?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToIntercorrencias = () => {
    navigate(`/intercorrencias?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToPainelIntercorrencias = () => {
    navigate(`/painel-intercorrencias?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToGamificacao = () => {
    navigate(`/gamificacao?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToAdministracaoMedicamentos = () => {
    navigate(`/administracao-medicamentos?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToVacinas = () => {
    navigate(`/controle-vacinas-publico?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToMeusDocumentos = () => {
    navigate(`/meus-documentos?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToContracheques = () => {
    navigate(`/meus-contracheques?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToMinhasFolhasPonto = () => {
    navigate(`/minhas-folhas-ponto?funcionario_id=${funcionarioId}&funcionario_nome=${encodeURIComponent(funcionarioNome)}`);
  };

  const navigateToAuth = () => {
    window.open('/auth', '_blank');
  };

  const getGreeting = () => {
    const hour = Number(formatInTimeZone(new Date(), 'America/Sao_Paulo', 'HH'));
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  if (!funcionarioId) {
    return (
      <>
      <div className="min-h-screen bg-senex-deep flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center space-y-6">
          <img src={careLogo} alt="SenexCare" className="w-56 sm:w-64 h-auto mx-auto object-contain" />
          <h1 className="text-2xl sm:text-3xl font-bold text-white break-words">{companyName}</h1>
          <p className="text-5xl font-bold tabular-nums text-senex-light">{formatInTimeZone(currentTime, 'America/Sao_Paulo', 'HH:mm')}</p>
          <p className="-mt-4 text-lg text-senex-light/90 capitalize">{currentTime.toLocaleDateString('pt-BR', { weekday: 'long', timeZone: 'America/Sao_Paulo' })}, {formatInTimeZone(currentTime, 'America/Sao_Paulo', 'dd/MM')}</p>
          <CodigoFuncionarioInput integrado onFuncionarioValidado={handleFuncionarioValidado} />
          <Button onClick={navigateToAuth} variant="ghost" className="text-senex-light hover:bg-senex-soft hover:text-white">
            <Shield className="w-4 h-4 mr-2" /> Gestão
          </Button>
        </div>
      </div>
      {pendingBiometria && (
        <ValidacaoBiometricaDialog
          open={biometriaOpen}
          onOpenChange={setBiometriaOpen}
          funcionarioId={pendingBiometria.id}
          funcionarioNome={pendingBiometria.nome}
          descriptorInicial={pendingBiometria.biometriaFacial}
          contexto="login_portal"
          onValidado={concluirLoginAposBiometria}
          onCancelado={cancelarLogin}
        />
      )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-senex-deep p-4">
      <div className="container mx-auto max-w-2xl">
        {/* Cabeçalho: logo do sistema, empresa, saudação curta e hora */}
        <header className="flex items-center gap-4 mb-6 pt-2">
          <img src={careLogo} alt="SenexCare" className="w-24 h-auto object-contain flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-senex-light font-medium truncate">{companyName}</p>
            <h1 className="text-2xl font-bold text-white truncate">Olá, {funcionarioNome.split(' ')[0]}!</h1>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold tabular-nums text-senex-light">{formatInTimeZone(currentTime, 'America/Sao_Paulo', 'HH:mm')}</p>
            <p className="text-sm text-senex-light/80 capitalize">{currentTime.toLocaleDateString('pt-BR', { weekday: 'short', timeZone: 'America/Sao_Paulo' }).replace('.', '')}, {formatInTimeZone(currentTime, 'America/Sao_Paulo', 'dd/MM')}</p>
          </div>
        </header>

        {/* Seleção de funcionalidade */}
        <div className="space-y-6">
          {modulos === null ? (
            <p role="status" className="text-senex-light text-xl text-center">Verificando seus acessos...</p>
          ) : (
            <section aria-label="Escolha sua área" className="grid grid-cols-2 gap-4">
              {frentes.ponto && <FeatureCard title="Ponto" description={ponto.sugestao?.motivo ?? "Entrada, saída e intervalos"} icon={Fingerprint} color="green" buttonLabel="Registrar Ponto" onClick={navigateToRegistroPonto} featured />}
              <FeatureCard title="Meu RH" description={docsPendentes ? `${docsPendentes} documento(s) para assinar. Escala, folhas e contracheques.` : "Sua escala, folhas, contracheques e documentos"} icon={Briefcase} color="blue" buttonLabel={mostrarRH ? "Fechar Meu RH" : "Abrir Meu RH"} onClick={() => setSearchParams(prev => { const next = new URLSearchParams(prev); if (mostrarRH) next.delete('frente'); else next.set('frente','rh'); return next; })} />
              {frentes.cuidados && <FeatureCard title="Cuidados" description="Residentes, rotinas, medicamentos e agenda" icon={HeartHandshake} color="green" buttonLabel="Entrar nos Cuidados" onClick={() => navigate('/cuidados')} featured />}
            </section>
          )}
          {pode('intercorrencias') && <FeatureCard title="Intercorrências" description="Registro, evolução e transferência hospitalar" icon={AlertTriangle} color="red" buttonLabel="Abrir" onClick={navigateToIntercorrencias} />}
          {frentes.cuidados && <details className="rounded-3xl bg-senex-soft p-4 text-white"><summary className="cursor-pointer text-lg font-semibold flex items-center gap-2"><Bell className="w-6 h-6 text-senex-light" /> Lembretes</summary><div className="mt-4 rounded-2xl bg-background p-2 text-foreground"><PainelLembretes funcionarioId={funcionarioId} funcionarioNome={funcionarioNome} onAcaoLembrete={tipo => {
            if (tipo.startsWith('ponto_') && frentes.ponto) navigateToRegistroPonto();
            else if (tipo.startsWith('prontuario_') && pode('prontuario')) navigateToProntuario();
            else if (tipo === 'medicamento_horario' && pode('medicamentos')) navigateToAdministracaoMedicamentos();
          }} /></div></details>}
          {ponto.isError && frentes.ponto && <p className="text-senex-light text-base text-center" role="alert">Não deu para ver sua escala agora.</p>}

          {/* Autoatendimento: somente dados do próprio colaborador. */}
          {mostrarRH && <section aria-label="Serviços do Meu RH">
            <div className="flex items-center gap-2 mb-3 px-1">
              <div className="h-1 w-8 bg-senex-light rounded-full" />
              <h2 className="text-white text-lg font-semibold">Meu RH</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {funcionarioRegistraPonto && pode('folhas_ponto') && (
                <FeatureCard title="Folhas de ponto" description="Folhas mensais publicadas pelo gestor" icon={FileText} color="blue" buttonLabel="Ver Folhas" onClick={navigateToMinhasFolhasPonto} />
              )}
              {pode('escala') && <FeatureCard title="Escala" description="Seus dias escalados no mês" icon={CalendarDays} color="teal" buttonLabel="Ver Escala" onClick={navigateToMinhaEscala} />}
              {bioStatus && !bioStatus.cadastrada && (
                <FeatureCard title="Cadastrar rosto" description="Necessário para assinar documentos" icon={ScanFace} color="orange" buttonLabel="Cadastrar" onClick={() => setAutoCadastroOpen(true)} featured />
              )}
              {pode('documentos') && <FeatureCard title={docsPendentes > 0 ? `Assinar (${docsPendentes})` : "Documentos"} description={docsPendentes > 0 ? `${docsPendentes} documento(s) para assinar` : "Assine com biometria facial"} icon={PenLine} color={docsPendentes > 0 ? "red" : "indigo"} buttonLabel={docsPendentes > 0 ? "Assinar agora" : "Ver Documentos"} onClick={navigateToMeusDocumentos} featured={docsPendentes > 0} />}
              {pode('contracheques') && <FeatureCard title="Contracheques" description="Baixe seus holerites por mês" icon={Receipt} color="emerald" buttonLabel="Ver Contracheques" onClick={navigateToContracheques} />}
              <FeatureCard title="Denúncias" description="Relate assédio com sigilo" icon={ShieldAlert} color="teal" buttonLabel="Abrir" onClick={() => window.open('/denuncia', '_blank', 'noopener')} />
              {pode('desempenho') && <FeatureCard title="Prêmios" description="Pontos, nível e prêmios" icon={Trophy} color="yellow" buttonLabel="Ver Desempenho" onClick={navigateToGamificacao} />}
            </div>
          </section>

          }

          {/* D. PAINEL DO SUPERVISOR (unificado) */}
          {frentes.supervisao && (
            <section>
              <div className="flex items-center gap-2 mb-3 px-1">
                <div className="h-1 w-8 bg-senex-light rounded-full" />
                <h2 className="text-white text-lg font-semibold">Supervisão</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FeatureCard title="Painel" description="Estoques, intercorrências e assistente" icon={LayoutDashboard} color="indigo" buttonLabel="Abrir" onClick={navigateToPainelIntercorrencias} />
                <FeatureCard title="Equipe" description="Prontuários da equipe" icon={Users} color="indigo" buttonLabel="Abrir" onClick={navigateToSupervisor} />
              </div>
            </section>
          )}

          {/* C. Menos importante */}
          {mostrarRH && <section>
            <div className="flex items-center gap-2 mb-3 px-1">
              <div className="h-1 w-8 bg-senex-light rounded-full" />
              <h2 className="text-white text-lg font-semibold">Outros</h2>
            </div>
            {pode('feedback') && <FeatureCard title="Opinião" description="Avalie e sugira melhorias para o SENEXCARE" icon={MessageSquareHeart} color="amber" buttonLabel="Avaliar" onClick={navigateToFeedback} />}
          </section>}


          {funcionarioId && (
            <AutoCadastroBiometriaDialog
              open={autoCadastroOpen}
              onOpenChange={setAutoCadastroOpen}
              funcionarioId={funcionarioId}
              funcionarioNome={funcionarioNome}
              onConcluido={() => recarregarBioStatus()}
            />
          )}

          {/* Botão de logout */}
          <div className="text-center mt-6 sm:mt-8 space-y-4">
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="h-12 px-6 text-lg text-senex-light hover:bg-senex-soft hover:text-white"
            >
              <LogOut className="w-5 h-5 mr-2" /> Sair
            </Button>
            
            {/* Separador visual */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
            </div>
            
          </div>
        </div>
      </div>
      {/* Avisos com confirmação de recebimento obrigatória */}
      <AvisosPendentesDialog funcionarioId={funcionarioId} />
    </div>
  );
}