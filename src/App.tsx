import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { TenantProvider } from "@/contexts/TenantContext";
import { AdminLayout } from "@/layouts/AdminLayout";
import { PublicLayout } from "@/layouts/PublicLayout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ModuleGuard } from "@/components/saas/ModuleGuard";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import { UpdateAvailableBanner } from "@/components/UpdateAvailableBanner";

// Páginas públicas
import Auth from "./pages/Auth";
import FuncionarioAccess from "./pages/FuncionarioAccess";
import RegistroPonto from "./pages/RegistroPonto";
import Prontuario from "./pages/Prontuario";
import ControleTemperaturaPublico from "./pages/ControleTemperaturaPublico";
import ControleFraldasPublico from "./pages/ControleFraldasPublico";
import MinhaEscala from "./pages/MinhaEscala";
import MeusPontos from "./pages/MeusPontos";
import FeedbackSistema from "./pages/FeedbackSistema";
import SupervisorProntuarios from "./pages/SupervisorProntuarios";
import MeusProntuarios from "./pages/MeusProntuarios";
import IncidentesSaude from "./pages/IncidentesSaude";
import IncidenteNovo from "./pages/IncidenteNovo";
import IncidenteDetalhe from "./pages/IncidenteDetalhe";
import IncidenteAssinar from "./pages/IncidenteAssinar";
import ValidarIncidente from "./pages/ValidarIncidente";
import PainelIntercorrencias from "./pages/PainelIntercorrencias";
import ContratoTemporarioPublico from "./pages/ContratoTemporarioPublico";
import AdministracaoMedicamentosPublico from "./pages/AdministracaoMedicamentosPublico";
import FichaAcolhimentoPublico from "./pages/FichaAcolhimentoPublico";
import VerificarDocumento from "./pages/VerificarDocumento";
import Denuncia from "./pages/Denuncia";
import AcompanharDenuncia from "./pages/AcompanharDenuncia";
import CanalDenuncias from "./pages/CanalDenuncias";
import NotFound from "./pages/NotFound";
import Unsubscribe from "./pages/Unsubscribe";
import Landing from "./pages/Landing";
import AnexoAfastamentoPublico from "./pages/AnexoAfastamentoPublico";
import PortalCuidados from "./pages/PortalCuidados";
import AgendaCuidados from "./components/cuidados/AgendaCuidados";
import RotinasDia from "./components/cuidados/RotinasDia";
import RosaOrientacoes from "./pages/RosaOrientacoes";
import RemocoesMedicamentos from "./pages/RemocoesMedicamentos";

// Páginas protegidas (admin)
import Index from "./pages/Index";
import Funcionarios from "./pages/Funcionarios";
import NovoFuncionario from "./pages/NovoFuncionario";
import Cargos from "./pages/Cargos";
import HistoricoErros from "./pages/HistoricoErros";
import ControleAssinaturas from "./pages/ControleAssinaturas";
import EditarFuncionario from "./pages/EditarFuncionario";
import FichaFuncionario from "./pages/FichaFuncionario";
import Escalas from "./pages/Escalas";
import ApropriacaoHoras from "./pages/ApropriacaoHoras";
import AnaliseCondutas from "./pages/AnaliseCondutas";
import Relatorios from "./pages/Relatorios";
import Faltas from "./pages/Faltas";
import Configuracoes from "./pages/Configuracoes";
import ConfiguracoesAlertas from "./pages/ConfiguracoesAlertas";
import RelatoriosIA from "./pages/RelatoriosIA";
import Residentes from "./pages/Residentes";
import ControleProntuarios from "./pages/ControleProntuarios";
import ConfiguracaoFormulario from "./pages/ConfiguracaoFormulario";
import ControleMedicamentos from "./pages/ControleMedicamentos";
import ControleTemperatura from "./pages/ControleTemperatura";
import ControleFraldas from "./pages/ControleFraldas";
import NotificacoesWhatsApp from "./pages/NotificacoesWhatsApp";
import GerenciamentoWhatsApp from "./pages/GerenciamentoWhatsApp";
import AnaliseFeedback from "./pages/AnaliseFeedback";
import AdvertenciasSuspensoes from "./pages/AdvertenciasSuspensoes";
import MeusDocumentos from "./pages/MeusDocumentos";
import DocumentosInternos from "./pages/DocumentosInternos";
import GestaoIntercorrencias from "./pages/GestaoIntercorrencias";
import Gamificacao from "./pages/Gamificacao";
import GestaoGamificacao from "./pages/GestaoGamificacao";
import ControleVacinas from "./pages/ControleVacinas";
import ControleVacinasPublico from "./pages/ControleVacinasPublico";
import Financeiro from "./pages/Financeiro";
import Contracheques from "./pages/Contracheques";
import MeusContracheques from "./pages/MeusContracheques";
import MinhasFolhasPonto from "./pages/MinhasFolhasPonto";
import Assinaturas from "./pages/Assinaturas";
import AssinaturaPublica from "./pages/AssinaturaPublica";

// SaaS / Plataforma
import { SuperAdminLayout } from "@/layouts/SuperAdminLayout";
import DashboardSaaS from "./pages/admin-saas/DashboardSaaS";
import EmpresasSaaS from "./pages/admin-saas/EmpresasSaaS";
import EmpresaDetalhe from "./pages/admin-saas/EmpresaDetalhe";
import PlanosSaaS from "./pages/admin-saas/PlanosSaaS";
import AssinaturasSaaS from "./pages/admin-saas/AssinaturasSaaS";
import FaturasSaaS from "./pages/admin-saas/FaturasSaaS";
import AuditoriaUso from "./pages/admin-saas/AuditoriaUso";
import MinhaAssinatura from "./pages/MinhaAssinatura";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
        <UpdateAvailableBanner />
        <PWAInstallPrompt />
        <TenantProvider>
          <Routes>
            {/* Rotas públicas - layout simples sem sidebar */}
            <Route element={<PublicLayout />}>
              <Route path="/auth" element={<Auth />} />
              <Route path="/" element={<FuncionarioAccess />} />
              <Route path="/funcionario-access" element={<FuncionarioAccess />} />
              <Route path="/registro-ponto" element={<RegistroPonto />} />
              <Route path="/assinar/:token" element={<AssinaturaPublica />} />
              <Route path="/prontuario" element={<Prontuario />} />
              <Route path="/temperatura-medicamentos" element={<ControleTemperaturaPublico />} />
              <Route path="/controle-fraldas-publico" element={<ControleFraldasPublico />} />
              <Route path="/minha-escala" element={<MinhaEscala />} />
              <Route path="/meus-pontos" element={<MeusPontos />} />
              <Route path="/feedback-sistema" element={<FeedbackSistema />} />
              <Route path="/supervisor-prontuarios" element={<SupervisorProntuarios />} />
              <Route path="/meus-prontuarios" element={<MeusProntuarios />} />
              <Route path="/intercorrencias" element={<IncidentesSaude />} />
              <Route path="/intercorrencias/nova" element={<IncidenteNovo />} />
              <Route path="/intercorrencias/:id" element={<IncidenteDetalhe />} />
              <Route path="/intercorrencias/:id/assinar" element={<IncidenteAssinar />} />
              <Route path="/validar/:hash" element={<ValidarIncidente />} />
              <Route path="/painel-intercorrencias" element={<PainelIntercorrencias />} />
              <Route path="/contrato-temporario/:token" element={<ContratoTemporarioPublico />} />
              <Route path="/administracao-medicamentos" element={<AdministracaoMedicamentosPublico />} />
              <Route path="/ficha-acolhimento/:token" element={<FichaAcolhimentoPublico />} />
              <Route path="/gamificacao" element={<Gamificacao />} />
              <Route path="/controle-vacinas-publico" element={<ControleVacinasPublico />} />
              <Route path="/meus-contracheques" element={<MeusContracheques />} />
              <Route path="/minhas-folhas-ponto" element={<MinhasFolhasPonto />} />
              <Route path="/meus-documentos" element={<MeusDocumentos />} />
              <Route path="/unsubscribe" element={<Unsubscribe />} />
              <Route path="/verificar-documento" element={<VerificarDocumento />} />
              <Route path="/denuncia" element={<Denuncia />} />
              <Route path="/denuncia/acompanhar" element={<AcompanharDenuncia />} />
              <Route path="/anexo-afastamento/:token" element={<AnexoAfastamentoPublico />} />
              <Route path="/cuidados" element={<PortalCuidados />}>
                <Route path="prontuario" element={<Prontuario />} />
                <Route path="medicamentos" element={<AdministracaoMedicamentosPublico />} />
                <Route path="fraldas" element={<ControleFraldasPublico />} />
                <Route path="temperatura" element={<ControleTemperaturaPublico />} />
                <Route path="vacinas" element={<ControleVacinasPublico />} />
                <Route path="intercorrencias" element={<IncidentesSaude />} />
                <Route path="meus_prontuarios" element={<MeusProntuarios />} />
                <Route path="agenda" element={<AgendaCuidados />} />
                <Route path="rotinas" element={<RotinasDia />} />
              </Route>
              <Route path="/landing" element={<Landing />} />
            </Route>

            {/* Rotas protegidas - layout com sidebar */}
            <Route element={<AdminLayout />}>
              <Route path="/dashboard" element={<ProtectedRoute><Index /></ProtectedRoute>} />
              <Route path="/funcionarios" element={<ProtectedRoute><Funcionarios /></ProtectedRoute>} />
              <Route path="/funcionarios/novo" element={<ProtectedRoute><NovoFuncionario /></ProtectedRoute>} />
              <Route path="/cargos" element={<ProtectedRoute><Cargos /></ProtectedRoute>} />
              <Route path="/funcionarios/:id/editar" element={<ProtectedRoute><EditarFuncionario /></ProtectedRoute>} />
              <Route path="/funcionarios/:id/ficha" element={<ProtectedRoute><FichaFuncionario /></ProtectedRoute>} />
              <Route path="/escalas" element={<ProtectedRoute><Escalas /></ProtectedRoute>} />
              <Route path="/apropriacao" element={<ProtectedRoute><ApropriacaoHoras /></ProtectedRoute>} />
              <Route path="/analise-condutas" element={<ProtectedRoute><AnaliseCondutas /></ProtectedRoute>} />
              <Route path="/relatorios" element={<ProtectedRoute><Relatorios /></ProtectedRoute>} />
              <Route path="/faltas" element={<ProtectedRoute><Faltas /></ProtectedRoute>} />
              <Route path="/configuracoes" element={<ProtectedRoute><Configuracoes /></ProtectedRoute>} />
              <Route path="/configuracoes-alertas" element={<ProtectedRoute><ConfiguracoesAlertas /></ProtectedRoute>} />
              <Route path="/residentes" element={<ProtectedRoute><Residentes /></ProtectedRoute>} />
              <Route path="/financeiro" element={<ProtectedRoute><Financeiro /></ProtectedRoute>} />
              <Route path="/contracheques" element={<ProtectedRoute><Contracheques /></ProtectedRoute>} />
              <Route path="/controle-prontuarios" element={<ProtectedRoute><ControleProntuarios /></ProtectedRoute>} />
              <Route path="/configuracao-formulario" element={<ProtectedRoute><ConfiguracaoFormulario /></ProtectedRoute>} />
              <Route path="/controle-medicamentos" element={<ProtectedRoute><ModuleGuard modulo="medicamentos"><ControleMedicamentos /></ModuleGuard></ProtectedRoute>} />
              <Route path="/controle-temperatura" element={<ProtectedRoute><ModuleGuard modulo="temperatura"><ControleTemperatura /></ModuleGuard></ProtectedRoute>} />
              <Route path="/controle-fraldas" element={<ProtectedRoute><ModuleGuard modulo="fraldas"><ControleFraldas /></ModuleGuard></ProtectedRoute>} />
              <Route path="/notificacoes-whatsapp" element={<ProtectedRoute><ModuleGuard modulo="whatsapp"><NotificacoesWhatsApp /></ModuleGuard></ProtectedRoute>} />
              <Route path="/gerenciamento-whatsapp" element={<ProtectedRoute><ModuleGuard modulo="whatsapp"><GerenciamentoWhatsApp /></ModuleGuard></ProtectedRoute>} />
              <Route path="/analise-feedback" element={<ProtectedRoute><AnaliseFeedback /></ProtectedRoute>} />
              <Route path="/advertencias-suspensoes" element={<ProtectedRoute><ModuleGuard modulo="advertencias"><AdvertenciasSuspensoes /></ModuleGuard></ProtectedRoute>} />
              <Route path="/documentos-internos" element={<ProtectedRoute><DocumentosInternos /></ProtectedRoute>} />
              <Route path="/gestao-intercorrencias" element={<ProtectedRoute><ModuleGuard modulo="intercorrencias"><IncidentesSaude /></ModuleGuard></ProtectedRoute>} />
              <Route path="/gestao-intercorrencias/anteriores" element={<ProtectedRoute><ModuleGuard modulo="intercorrencias"><GestaoIntercorrencias /></ModuleGuard></ProtectedRoute>} />
              <Route path="/gestao-intercorrencias/nova" element={<ProtectedRoute><ModuleGuard modulo="intercorrencias"><IncidenteNovo /></ModuleGuard></ProtectedRoute>} />
              <Route path="/gestao-intercorrencias/:id" element={<ProtectedRoute><ModuleGuard modulo="intercorrencias"><IncidenteDetalhe /></ModuleGuard></ProtectedRoute>} />
              <Route path="/gestao-intercorrencias/:id/assinar" element={<ProtectedRoute><ModuleGuard modulo="intercorrencias"><IncidenteAssinar /></ModuleGuard></ProtectedRoute>} />
              <Route path="/gestao-gamificacao" element={<ProtectedRoute><ModuleGuard modulo="gamificacao"><GestaoGamificacao /></ModuleGuard></ProtectedRoute>} />
              <Route path="/controle-vacinas" element={<ProtectedRoute><ModuleGuard modulo="vacinas"><ControleVacinas /></ModuleGuard></ProtectedRoute>} />
              <Route path="/relatorios-ia" element={<ProtectedRoute><ModuleGuard modulo="relatorios_ia"><RelatoriosIA /></ModuleGuard></ProtectedRoute>} />
              <Route path="/controle-assinaturas" element={<ProtectedRoute><ControleAssinaturas /></ProtectedRoute>} />
              <Route path="/historico-erros" element={<Navigate to="/admin-saas/historico-erros" replace />} />
              <Route path="/remocoes-medicamentos" element={<ProtectedRoute><RemocoesMedicamentos /></ProtectedRoute>} />
              <Route path="/rosa-orientacoes" element={<ProtectedRoute><RosaOrientacoes /></ProtectedRoute>} />
              <Route path="/canal-denuncias" element={<ProtectedRoute><CanalDenuncias /></ProtectedRoute>} />
              <Route path="/assinaturas" element={<ProtectedRoute><Assinaturas /></ProtectedRoute>} />
              <Route path="/configuracoes/assinatura" element={<ProtectedRoute><MinhaAssinatura /></ProtectedRoute>} />
            </Route>

            {/* Painel Super-Admin (operação SaaS) */}
            <Route element={<SuperAdminLayout />}>
              <Route path="/admin-saas" element={<DashboardSaaS />} />
              <Route path="/admin-saas/empresas" element={<EmpresasSaaS />} />
              <Route path="/admin-saas/empresas/:id" element={<EmpresaDetalhe />} />
              <Route path="/admin-saas/planos" element={<PlanosSaaS />} />
              <Route path="/admin-saas/assinaturas" element={<AssinaturasSaaS />} />
              <Route path="/admin-saas/faturas" element={<FaturasSaaS />} />
              <Route path="/admin-saas/auditoria-uso" element={<AuditoriaUso />} />
              <Route path="/admin-saas/historico-erros" element={<HistoricoErros />} />
            </Route>

            {/* Fallback 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </TenantProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
