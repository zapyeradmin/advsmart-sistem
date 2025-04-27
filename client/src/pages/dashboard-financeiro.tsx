import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/ui/sidebar";
import { 
  BanknoteIcon, 
  Download, 
  ChevronRight, 
  Plus, 
  CalendarClock, 
  Calendar, 
  Clock, 
  CalendarCheck, 
  CalendarX,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FinancialDashboard } from "@/components/ui/financial-dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "wouter";

export default function DashboardFinanceiroPage() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  
  const { data: kpisData, isLoading: loadingKPIs } = useQuery({
    queryKey: ['/api/financeiro/kpis'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/kpis');
      if (!res.ok) throw new Error('Erro ao carregar KPIs financeiros');
      return res.json();
    }
  });
  
  const { data: distribuicaoData, isLoading: loadingDistribuicao } = useQuery({
    queryKey: ['/api/financeiro/distribuicao-especies'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/distribuicao-especies');
      if (!res.ok) throw new Error('Erro ao carregar distribuição financeira');
      return res.json();
    }
  });
  
  const { data: eficienciaData, isLoading: loadingEficiencia } = useQuery({
    queryKey: ['/api/financeiro/eficiencia-especialidade'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/eficiencia-especialidade');
      if (!res.ok) throw new Error('Erro ao carregar análise de eficiência');
      return res.json();
    }
  });
  
  const { data: metricasData, isLoading: loadingMetricas } = useQuery({
    queryKey: ['/api/financeiro/metricas-comparativas'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/metricas-comparativas');
      if (!res.ok) throw new Error('Erro ao carregar métricas comparativas');
      return res.json();
    }
  });
  
  const { data: custoBeneficioData, isLoading: loadingCustoBeneficio } = useQuery({
    queryKey: ['/api/financeiro/analise-custo-beneficio'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/analise-custo-beneficio');
      if (!res.ok) throw new Error('Erro ao carregar análise de custo-benefício');
      return res.json();
    }
  });
  
  // Buscar compromissos da agenda
  const { data: compromissos, isLoading: isLoadingCompromissos } = useQuery({
    queryKey: ["/api/agenda/compromissos"],
  });
  
  // Buscar clientes PF
  const { data: clientesPF } = useQuery({
    queryKey: ["/api/clientes/pf"],
  });
  
  // Buscar clientes PJ
  const { data: clientesPJ } = useQuery({
    queryKey: ["/api/clientes/pj"],
  });

  // Buscar cobranças próximas do vencimento (7 dias)
  const { data: proximasPagamentos, isLoading: isLoadingPagamentos } = useQuery({
    queryKey: ["/api/pagamentos/proximos-vencimento"],
    queryFn: async () => {
      const res = await fetch('/api/pagamentos/proximos-vencimento');
      if (!res.ok) throw new Error('Erro ao carregar pagamentos próximos do vencimento');
      return res.json();
    }
  });
  
  // Buscar cobranças vencidas ou com até 30 dias para vencer
  const { data: pagamentosVencidosOu30Dias, isLoading: isLoadingVencidosOu30Dias } = useQuery({
    queryKey: ["/api/pagamentos/vencidos-ou-30dias"],
    queryFn: async () => {
      const res = await fetch('/api/pagamentos/vencidos-ou-30dias');
      if (!res.ok) throw new Error('Erro ao carregar pagamentos vencidos ou com até 30 dias para vencer');
      return res.json();
    }
  });
  
  // Formatar data no padrão brasileiro
  const formatarData = (data: string | Date) => {
    if (!data) return "";
    return format(new Date(data), "dd/MM/yyyy", { locale: ptBR });
  };

  // Formatar valores monetários
  const formatarValor = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };
  
  // Obter nome do cliente
  const getNomeCliente = (clienteId: number, clienteTipo: string) => {
    if (clienteTipo === "PF") {
      const cliente = clientesPF?.find(c => c.id === clienteId);
      return cliente?.nome_completo || "Cliente";
    } else if (clienteTipo === "PJ") {
      const cliente = clientesPJ?.find(c => c.id === clienteId);
      return cliente?.razao_social || "Empresa";
    }
    return "Cliente";
  };
  
  // Filtrar compromissos pendentes
  const proximosCompromissos = compromissos?.filter(comp => 
    comp.status === "pendente" && new Date(comp.data) >= new Date()
  ).sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime()).slice(0, 5) || [];
  
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <BanknoteIcon className="h-7 w-7 text-accent" />
                Dashboard Financeiro 
              </h1>
              <p className="text-muted-foreground">
                Análise avançada de desempenho financeiro com KPIs, distribuição por área e previsões
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>Exportar Relatório</span>
              </Button>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                <span>Nova Transação</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Dashboard Content */}
        <div className="mt-6">
          {loadingKPIs || loadingDistribuicao || loadingEficiencia ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Skeleton className="h-[120px] w-full" />
                <Skeleton className="h-[120px] w-full" />
                <Skeleton className="h-[120px] w-full" />
                <Skeleton className="h-[120px] w-full" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Skeleton className="h-[300px] w-full lg:col-span-1" />
                <Skeleton className="h-[300px] w-full lg:col-span-2" />
              </div>
            </div>
          ) : (
            <FinancialDashboard />
          )}
        </div>
        
        {/* Área de informações financeiras em 2 colunas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-8">
          {/* Coluna 1: Agenda de Compromissos */}
          <Card className="bg-secondary/50 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-sans font-bold flex items-center">
                <CalendarClock className="h-5 w-5 mr-2 text-accent" />
                Compromissos Financeiros
              </CardTitle>
              <Link to="/agenda">
                <Button variant="link" className="text-accent h-8 p-0">
                  Ver todos
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-4">
              {isLoadingCompromissos ? (
                <div className="flex justify-center items-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : proximosCompromissos.length > 0 ? (
                <div className="space-y-4">
                  {proximosCompromissos.map((compromisso) => {
                    // Determinar o ícone e cor com base no tipo
                    let IconComponent = Calendar;
                    let iconColor = "text-accent";
                    
                    if (compromisso.tipo === "audiencia") {
                      IconComponent = Calendar;
                      iconColor = "text-accent";
                    } else if (compromisso.tipo === "prazo") {
                      IconComponent = Clock;
                      iconColor = "text-amber-500";
                    } else if (compromisso.tipo === "reuniao") {
                      IconComponent = CalendarCheck;
                      iconColor = "text-emerald-500";
                    } else {
                      IconComponent = CalendarX;
                      iconColor = "text-indigo-500";
                    }
                    
                    // Determinar a prioridade
                    let priorityBadge;
                    if (compromisso.prioridade === "alta") {
                      priorityBadge = <Badge variant="outline" className="bg-red-500/10 text-red-500">Alta</Badge>;
                    } else if (compromisso.prioridade === "media") {
                      priorityBadge = <Badge variant="outline" className="bg-amber-500/10 text-amber-500">Média</Badge>;
                    } else {
                      priorityBadge = <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500">Baixa</Badge>;
                    }
                    
                    return (
                      <div key={compromisso.id} className="flex items-center p-3 hover:bg-background/40 rounded-lg transition-colors">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${iconColor} bg-background/80`}>
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <div className="ml-3 flex-1">
                          <p className="font-medium">{compromisso.titulo}</p>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <span>{formatarData(compromisso.data)}</span>
                            <span className="mx-1">•</span>
                            <span>{compromisso.hora_inicio}</span>
                            {compromisso.cliente_id && compromisso.cliente_tipo && (
                              <>
                                <span className="mx-1">•</span>
                                <span>{getNomeCliente(compromisso.cliente_id, compromisso.cliente_tipo)}</span>
                              </>
                            )}
                          </div>
                        </div>
                        {priorityBadge}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                  <Calendar className="h-16 w-16 mb-4 opacity-20" />
                  <p>Nenhum compromisso financeiro</p>
                  <p className="text-sm">Agenda financeira livre para os próximos dias</p>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Coluna 2: Cobranças Próximas do Vencimento */}
          <Card className="lg:col-span-2 bg-secondary/50 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-sans font-bold flex items-center">
                <BanknoteIcon className="h-5 w-5 mr-2 text-emerald-500" />
                Cobranças Próximas do Vencimento
              </CardTitle>
              <Link to="/cobrancas">
                <Button variant="link" className="text-accent h-8 p-0">
                  Ver todas
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-4">
              {isLoadingPagamentos ? (
                <div className="flex justify-center items-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : proximasPagamentos && proximasPagamentos.length > 0 ? (
                <div className="space-y-0">
                  <div className="grid grid-cols-7 text-xs font-semibold text-muted-foreground mb-2 px-3">
                    <div className="col-span-2">Processo</div>
                    <div>Cliente</div>
                    <div>Parcela</div>
                    <div>Valor</div>
                    <div>Vencimento</div>
                    <div>Situação</div>
                  </div>
                  <div className="space-y-1">
                    {proximasPagamentos.map((pagamento) => {
                      // Determinar a cor do status
                      let statusColor = "text-emerald-500 bg-emerald-500/10";
                      if (pagamento.situacao === "Vence Hoje") {
                        statusColor = "text-amber-500 bg-amber-500/10";
                      } else if (pagamento.situacao === "Próxima do Pagamento") {
                        statusColor = "text-blue-500 bg-blue-500/10";
                      }
                      
                      return (
                        <div key={pagamento.id} 
                             className="grid grid-cols-7 items-center p-3 hover:bg-background/40 rounded-lg transition-colors text-sm">
                          <div className="col-span-2 font-medium truncate">
                            <div className="truncate">{pagamento.titulo_processo || pagamento.numero_processo}</div>
                            <div className="text-xs text-muted-foreground">{pagamento.especie_nome}</div>
                          </div>
                          <div className="truncate">{pagamento.cliente_nome}</div>
                          <div>{pagamento.numero_parcela}ª</div>
                          <div className="font-medium">{formatarValor(pagamento.valor_parcela)}</div>
                          <div>{formatarData(pagamento.data_vencimento)}</div>
                          <div>
                            <Badge variant="outline" className={`${statusColor}`}>
                              {pagamento.situacao}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                  <BanknoteIcon className="h-16 w-16 mb-4 opacity-20" />
                  <p>Nenhuma cobrança próxima</p>
                  <p className="text-sm">Não há cobranças com vencimento próximo</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        {/* Seção de Cobranças Vencidas ou com até 30 dias para vencer */}
        <div className="mt-8">
          <Card className="bg-secondary/50 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-sans font-bold flex items-center">
                <BanknoteIcon className="h-5 w-5 mr-2 text-red-500" />
                Cobranças Vencidas ou com Vencimento em até 30 dias
              </CardTitle>
              <Link to="/cobrancas">
                <Button variant="link" className="text-accent h-8 p-0">
                  Ver todas
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-4">
              {isLoadingVencidosOu30Dias ? (
                <div className="flex justify-center items-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : pagamentosVencidosOu30Dias && pagamentosVencidosOu30Dias.length > 0 ? (
                <div className="space-y-0">
                  <div className="grid grid-cols-8 text-xs font-semibold text-muted-foreground mb-2 px-3">
                    <div className="col-span-2">Processo</div>
                    <div>Cliente</div>
                    <div>Parcela</div>
                    <div>Valor</div>
                    <div>Vencimento</div>
                    <div>Situação</div>
                    <div>Status</div>
                  </div>
                  <div className="space-y-1 max-h-[500px] overflow-y-auto">
                    {pagamentosVencidosOu30Dias.map((pagamento) => {
                      // Determinar a cor do status
                      let statusColor = "text-blue-500 bg-blue-500/10";
                      if (pagamento.situacao === "Em atraso" || pagamento.situacao === "Super Atrasada" || pagamento.status_vencimento === "vencida") {
                        statusColor = "text-red-500 bg-red-500/10";
                      } else if (pagamento.situacao === "Vence Hoje") {
                        statusColor = "text-amber-500 bg-amber-500/10";
                      } else if (pagamento.situacao === "Em dia") {
                        statusColor = "text-emerald-500 bg-emerald-500/10";
                      }
                      
                      // Calcular dias até o vencimento ou dias de atraso
                      const hoje = new Date();
                      const dataVencimento = new Date(pagamento.data_vencimento);
                      const diffDias = Math.floor((dataVencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
                      
                      let statusText = "";
                      if (diffDias < 0) {
                        statusText = `${Math.abs(diffDias)} dias de atraso`;
                      } else if (diffDias === 0) {
                        statusText = "Vence hoje";
                      } else {
                        statusText = `Vence em ${diffDias} dias`;
                      }
                      
                      return (
                        <div key={pagamento.id} 
                             className={`grid grid-cols-8 items-center p-3 hover:bg-background/40 rounded-lg transition-colors text-sm ${pagamento.status_vencimento === 'vencida' ? 'bg-red-500/5' : ''}`}>
                          <div className="col-span-2 font-medium truncate">
                            <div className="truncate">{pagamento.titulo_processo || pagamento.numero_processo}</div>
                            <div className="text-xs text-muted-foreground">{pagamento.especie_nome}</div>
                          </div>
                          <div className="truncate">{pagamento.cliente_nome}</div>
                          <div>{pagamento.numero_parcela}ª</div>
                          <div className="font-medium">{formatarValor(pagamento.valor_parcela)}</div>
                          <div>{formatarData(pagamento.data_vencimento)}</div>
                          <div>
                            <Badge variant="outline" className={`${statusColor}`}>
                              {pagamento.situacao}
                            </Badge>
                          </div>
                          <div className="text-xs">
                            {statusText}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                  <BanknoteIcon className="h-16 w-16 mb-4 opacity-20" />
                  <p>Nenhuma cobrança vencida ou com vencimento próximo</p>
                  <p className="text-sm">Não há cobranças vencidas ou com vencimento nos próximos 30 dias</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}