import React, { Suspense } from "react";
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { NotificationProvider } from "@/hooks/use-notifications";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import ClientesPage from "@/pages/clientes-new";
import ClientesAtualizadoPage from "@/pages/clientes-atualizado";
import ProcessosPage from "@/pages/processos";
import ProcessosForm from "@/pages/processos-form";
import ProcessoDetalhes from "@/pages/processo-detalhes";
import GestaoProcessos from "@/pages/gestao-processos";
import FinanceiroPage from "@/pages/financeiro";
import CobrancasPage from "@/pages/cobrancas";
import RelatoriosPage from "@/pages/relatorios";
import AgendaPage from "@/pages/agenda";
import DocumentosPage from "@/pages/documentos";
import ConfiguracoesPage from "@/pages/configuracoes";
import UsuariosPage from "@/pages/usuarios";
import AssistenteIAPage from "@/pages/assistente-ia";
import RecursosLegaisPage from "@/pages/recursos-legais";
import RecursoDetalhesPage from "@/pages/recurso-detalhes";
import RecursoFormPage from "@/pages/recurso-form";
import ComunicacaoInternaPage from "@/pages/comunicacao-interna";
import NotificacoesPage from "@/pages/notificacoes";

import { ProtectedRoute } from "./lib/protected-route";
import { ThemeProvider } from "next-themes";
import { SidebarProvider } from "@/hooks/use-sidebar";

import RelatoriosFinanceirosPage from "./pages/relatorios-financeiros";
import DashboardFinanceiroPage from "./pages/dashboard-financeiro";

// Lazy loaded pages
const PerfilUsuarioPage = React.lazy(() => {
  console.log("Carregando página de perfil");
  return import("./pages/perfil-usuario");
});

// Componente para a página de notificações
const NotificacoesPageWrapper = () => {
  console.log("Renderizando a página de notificações");
  return <NotificacoesPage />;
};

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <ProtectedRoute path="/" component={DashboardFinanceiroPage} />
      <ProtectedRoute path="/dashboard" component={DashboardFinanceiroPage} />
      <ProtectedRoute path="/clientes" component={ClientesAtualizadoPage} />
      <ProtectedRoute path="/clientes-new" component={ClientesAtualizadoPage} />
      <ProtectedRoute path="/clientes-old" component={ClientesPage} />
      <ProtectedRoute path="/processos" component={ProcessosPage} />
      <ProtectedRoute path="/processos/novo" component={ProcessosForm} />
      <ProtectedRoute path="/processos/:id/editar" component={ProcessosForm} />
      <ProtectedRoute path="/processos/:id" component={ProcessoDetalhes} />
      <ProtectedRoute path="/gestao-processos" component={GestaoProcessos} />
      <ProtectedRoute path="/financeiro" component={FinanceiroPage} />
      <ProtectedRoute path="/cobrancas" component={CobrancasPage} />
      <ProtectedRoute path="/relatorios" component={RelatoriosPage} />
      <ProtectedRoute path="/relatorios-financeiros" component={RelatoriosFinanceirosPage} />

      <ProtectedRoute path="/agenda" component={AgendaPage} />
      <ProtectedRoute path="/documentos" component={DocumentosPage} />
      <ProtectedRoute path="/configuracoes" component={ConfiguracoesPage} />
      <ProtectedRoute path="/usuarios" component={UsuariosPage} />
      <ProtectedRoute path="/assistente-ia" component={AssistenteIAPage} />
      <ProtectedRoute path="/recursos-legais" component={RecursosLegaisPage} />
      <ProtectedRoute path="/recursos-legais/novo" component={RecursoFormPage} />
      <ProtectedRoute path="/recursos-legais/categoria/:categoriaId" component={RecursosLegaisPage} />
      <ProtectedRoute path="/recursos-legais/tipo/:tipo" component={RecursosLegaisPage} />
      <ProtectedRoute path="/recursos-legais/:id/editar" component={RecursoFormPage} />
      <ProtectedRoute path="/recursos-legais/:id" component={RecursoDetalhesPage} />
      <ProtectedRoute path="/comunicacao" component={ComunicacaoInternaPage} />
      <ProtectedRoute path="/comunicacao/:id" component={ComunicacaoInternaPage} />
      <ProtectedRoute path="/notificacoes" component={NotificacoesPageWrapper} />
      <Route 
        path="/perfil" 
        component={() => {
          const { user } = useAuth();
          if (!user) {
            return <Redirect to="/auth" />;
          }
          return (
            <Suspense fallback={<div className="flex justify-center items-center h-screen">Carregando...</div>}>
              <PerfilUsuarioPage />
            </Suspense>
          );
        }} 
      />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <AuthProvider>
          <NotificationProvider>
            <SidebarProvider>
              <TooltipProvider>
                <Toaster />
                <Router />
              </TooltipProvider>
            </SidebarProvider>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
