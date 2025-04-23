import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import ClientesPage from "@/pages/clientes-new";
import ClientesAtualizadoPage from "@/pages/clientes-atualizado";
import ProcessosPage from "@/pages/processos";
import ProcessosForm from "@/pages/processos-form";
import FinanceiroPage from "@/pages/financeiro";
import RelatoriosPage from "@/pages/relatorios";
import AgendaPage from "@/pages/agenda";
import DocumentosPage from "@/pages/documentos";
import ConfiguracoesPage from "@/pages/configuracoes";
import UsuariosPage from "@/pages/usuarios";
import { ProtectedRoute } from "./lib/protected-route";
import { ThemeProvider } from "next-themes";

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/" component={Dashboard} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/clientes" component={ClientesAtualizadoPage} />
      <Route path="/clientes-new" component={ClientesAtualizadoPage} />
      <Route path="/clientes-old" component={ClientesPage} />
      <Route path="/processos" component={ProcessosPage} />
      <Route path="/processos/novo" component={ProcessosForm} />
      <Route path="/processos/:id" component={ProcessosForm} />
      <Route path="/financeiro" component={FinanceiroPage} />
      <Route path="/relatorios" component={RelatoriosPage} />
      <Route path="/agenda" component={AgendaPage} />
      <Route path="/documentos" component={DocumentosPage} />
      <Route path="/configuracoes" component={ConfiguracoesPage} />
      <Route path="/usuarios" component={UsuariosPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
