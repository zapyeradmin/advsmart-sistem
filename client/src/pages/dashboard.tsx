import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/ui/sidebar";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { 
  ChartCard, 
  CustomAreaChart, 
  CustomPieChart, 
  CustomLineChart
} from "@/components/ui/chart";
import { 
  Users, 
  Briefcase, 
  BanknoteIcon, 
  File, 
  Download, 
  Plus, 
  MoreVertical,
  ChevronRight,
  Calendar,
  PieChart,
  Loader2,
  UserRound,
  Building2,
  FolderClosed,
  ScrollText,
  Clock,
  CalendarClock,
  CalendarCheck,
  CalendarX
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "wouter";

// Dados financeiros para simulação (mantido porque ainda não temos dados financeiros mensais)
const financialData = [
  { month: "Jan", receitas: 68000, despesas: 38000 },
  { month: "Fev", receitas: 72000, despesas: 42000 },
  { month: "Mar", receitas: 80000, despesas: 45000 },
  { month: "Abr", receitas: 85000, despesas: 43000 },
  { month: "Mai", receitas: 92000, despesas: 48000 },
  { month: "Jun", receitas: 100000, despesas: 52000 },
  { month: "Jul", receitas: 98000, despesas: 58000 },
  { month: "Ago", receitas: 95000, despesas: 61000 },
  { month: "Set", receitas: 110000, despesas: 64000 },
  { month: "Out", receitas: 115000, despesas: 62000 },
  { month: "Nov", receitas: 120000, despesas: 68000 },
  { month: "Dez", receitas: 125000, despesas: 72000 }
];

export default function Dashboard() {
  const { user } = useAuth();
  
  // Buscar estatísticas do dashboard com atualização automática a cada 15 segundos
  const { data: estatisticas, isLoading } = useQuery({
    queryKey: ["/api/dashboard/estatisticas"],
    refetchInterval: 15000, // Atualiza a cada 15 segundos
    refetchOnWindowFocus: true // Atualiza quando a janela ganha foco
  });
  
  // Buscar compromissos da agenda com atualização automática a cada 15 segundos
  const { data: compromissos, isLoading: isLoadingCompromissos } = useQuery({
    queryKey: ["/api/agenda/compromissos"],
    refetchInterval: 15000, // Atualiza a cada 15 segundos
    refetchOnWindowFocus: true // Atualiza quando a janela ganha foco
  });
  
  // Buscar clientes PF com atualização automática a cada 15 segundos
  const { data: clientesPF } = useQuery({
    queryKey: ["/api/clientes/pf"],
    refetchInterval: 15000, // Atualiza a cada 15 segundos
    refetchOnWindowFocus: true // Atualiza quando a janela ganha foco
  });
  
  // Buscar clientes PJ com atualização automática a cada 15 segundos
  const { data: clientesPJ } = useQuery({
    queryKey: ["/api/clientes/pj"],
    refetchInterval: 15000, // Atualiza a cada 15 segundos
    refetchOnWindowFocus: true // Atualiza quando a janela ganha foco
  });
  
  // Formatar valores financeiros
  const formatarValor = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(valor);
  };
  
  // Formatar data no padrão brasileiro
  const formatarData = (data: string | Date) => {
    if (!data) return "";
    return format(new Date(data), "dd/MM/yyyy", { locale: ptBR });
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
              <h1 className="text-2xl md:text-3xl font-sans font-bold">
                Bem-vindo, {user?.nome_completo?.split(' ')[0] || "Advogado"}
              </h1>
              <p className="text-muted-foreground">Resumo de atividades do escritório</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>Exportar dados</span>
              </Button>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                <span>Novo processo</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {isLoading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="p-6 space-y-2">
                  <div className="h-4 w-1/2 bg-muted rounded animate-pulse"></div>
                  <div className="h-8 w-1/3 bg-muted rounded animate-pulse"></div>
                </Card>
              ))}
            </>
          ) : (
            <>
              <StatCard
                title="Clientes ativos"
                value={estatisticas?.clientes?.total?.toString() || "0"}
                icon={<Users className="h-4 w-4" />}
                trend={{ value: 12.4, direction: "up" }}
                progress={{ 
                  current: estatisticas?.clientes?.total || 0, 
                  max: 300, 
                  label: "Meta: 300" 
                }}
                variant="success"
                footer={
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 mr-1"></div>
                        <span className="text-muted-foreground">PF: {estatisticas?.clientes?.pf}</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-sky-500 mr-1"></div>
                        <span className="text-muted-foreground">PJ: {estatisticas?.clientes?.pj}</span>
                      </div>
                    </div>
                  </div>
                }
              />
              
              <StatCard
                title="Processos ativos"
                value={estatisticas?.processos?.total?.toString() || "0"}
                icon={<Briefcase className="h-4 w-4" />}
                trend={{ value: 8.7, direction: "up" }}
                footer={
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 mr-1"></div>
                        <span className="text-muted-foreground">Em andamento</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-accent mr-1"></div>
                        <span className="text-muted-foreground">Concluídos</span>
                      </div>
                    </div>
                  </div>
                }
              />
              
              <StatCard
                title="Pagamentos pendentes"
                value={formatarValor(32360)} // Valor fixo conforme solicitado
                icon={<BanknoteIcon className="h-4 w-4" />}
                trend={{ value: 0, direction: "neutral" }}
                footer={
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-amber-500 mr-1"></div>
                        <span className="text-muted-foreground">A vencer</span>
                      </div>
                    </div>
                  </div>
                }
              />
              
              <StatCard
                title="Pagamentos atrasados"
                value={formatarValor(estatisticas?.financeiro?.pagamentosAtrasados || 0)}
                icon={<File className="h-4 w-4" />}
                trend={{ value: 0, direction: "neutral" }}
                variant="warning"
                footer={
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-red-500 mr-1"></div>
                        <span className="text-muted-foreground">Atrasados</span>
                      </div>
                    </div>
                  </div>
                }
              />
            </>
          )}
        </div>
        
        {/* Estatísticas detalhadas de Clientes e Processos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <Card className="bg-secondary/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-md flex items-center">
                <UserRound className="h-5 w-5 mr-2 text-indigo-500" />
                Clientes PF
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{estatisticas?.clientes?.pf || 0}</div>
              <p className="text-sm text-muted-foreground">Pessoa Física</p>
            </CardContent>
          </Card>
          
          <Card className="bg-secondary/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-md flex items-center">
                <Building2 className="h-5 w-5 mr-2 text-blue-500" />
                Clientes PJ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{estatisticas?.clientes?.pj || 0}</div>
              <p className="text-sm text-muted-foreground">Pessoa Jurídica</p>
            </CardContent>
          </Card>
          
          <Card className="bg-secondary/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-md flex items-center">
                <FolderClosed className="h-5 w-5 mr-2 text-amber-500" />
                Processos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{estatisticas?.processos?.total || 0}</div>
              <p className="text-sm text-muted-foreground">Total Cadastrados</p>
            </CardContent>
          </Card>
          
          <Card className="bg-secondary/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-md flex items-center">
                <ScrollText className="h-5 w-5 mr-2 text-emerald-500" />
                Previdenciários
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{estatisticas?.processos?.por_especialidade?.previdenciario || 0}</div>
              <p className="text-sm text-muted-foreground">Direito Previdenciário</p>
            </CardContent>
          </Card>
        </div>

        {/* Financial & Process Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
          <ChartCard 
            title="Desempenho financeiro" 
            description="Receitas e despesas dos últimos 12 meses"
            className="lg:col-span-2"
          >
            <div className="flex gap-4 mb-4 flex-wrap">
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-accent mr-2"></div>
                <span className="text-sm">Receitas</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-sky-500 mr-2"></div>
                <span className="text-sm">Despesas</span>
              </div>
            </div>
            
            <CustomAreaChart 
              data={financialData} 
              xAxisDataKey="month"
              areas={[
                { dataKey: "receitas", fill: "rgba(15, 155, 226, 0.1)", stroke: "#0f9be2" },
                { dataKey: "despesas", fill: "rgba(0, 207, 232, 0.1)", stroke: "#00cfe8" }
              ]}
            />
          </ChartCard>
          
          <ChartCard 
            title="Status dos processos" 
            action={
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            }
          >
            {isLoading ? (
              <div className="flex justify-center items-center h-80">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                <div className="flex justify-center my-8">
                  <div className="relative w-44 h-44">
                    {estatisticas?.processos?.status && estatisticas.processos.status.length > 0 ? (
                      <CustomPieChart 
                        data={estatisticas.processos.status}
                        dataKey="value"
                        nameKey="name"
                        colors={["#28c76f", "#0f9be2", "#ff9f43", "#ea5455"]}
                        innerRadius={60}
                        outerRadius={80}
                        height={180}
                      />
                    ) : (
                      <div className="flex h-[160px] w-full items-center justify-center">
                        <p className="text-sm text-muted-foreground">Nenhum dado disponível</p>
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center flex-col">
                      <span className="text-2xl font-bold">{estatisticas?.processos?.total || 0}</span>
                      <span className="text-xs text-muted-foreground">Total</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3 mt-6">
                  {estatisticas?.processos?.status && estatisticas.processos.status.length > 0 ? (
                    estatisticas.processos.status.map((status, index) => {
                      const total = estatisticas.processos.total || 0;
                      const percentage = total > 0 ? Math.round((status.value / total) * 100) : 0;
                      
                      const colors = ["bg-emerald-500", "bg-accent", "bg-amber-500", "bg-red-500"];
                      const bgColor = colors[index % colors.length];
                      
                      return (
                        <div key={status.name} className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className={`w-3 h-3 rounded-full ${bgColor} mr-3`}></div>
                            <span>{status.name}</span>
                          </div>
                          <div className="flex items-center">
                            <span className="font-medium">{status.value}</span>
                            <span className="text-muted-foreground text-sm ml-2">{percentage}%</span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex items-center justify-center p-4">
                      <p className="text-sm text-muted-foreground">Nenhum processo cadastrado</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </ChartCard>
        </div>
        
        {/* Agenda de Compromissos */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
          <Card className="bg-secondary shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-sans font-bold flex items-center">
                <CalendarClock className="h-5 w-5 mr-2 text-accent" />
                Compromissos Agendados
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
                  <p>Nenhum compromisso agendado</p>
                  <p className="text-sm">Sua agenda está livre para os próximos dias</p>
                </div>
              )}
            </CardContent>
          </Card>
          
          <Card className="bg-secondary shadow-lg lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-sans font-bold">Pagamentos pendentes</CardTitle>
              <div className="flex items-center gap-2">
                <select className="bg-background border-0 text-sm rounded-lg py-1.5 pl-3 pr-8 text-foreground">
                  <option>Este mês</option>
                  <option>Próximo mês</option>
                  <option>Todos</option>
                </select>
                <Button variant="link" className="text-accent h-8 p-0">
                  Ver todos
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-muted-foreground text-sm border-b border-background/60">
                      <th className="pb-3 font-medium">Cliente</th>
                      <th className="pb-3 font-medium">Processo</th>
                      <th className="pb-3 font-medium">Valor</th>
                      <th className="pb-3 font-medium">Vencimento</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-background/30 hover:bg-background/20">
                      <td className="py-3">
                        <div className="flex items-center">
                          <Avatar className="h-8 w-8 bg-background">
                            <AvatarFallback className="text-accent">MS</AvatarFallback>
                          </Avatar>
                          <span className="ml-2 font-medium">Maria Silva</span>
                        </div>
                      </td>
                      <td className="py-3 text-sm">
                        <div className="flex flex-col">
                          <span>Previdenciário</span>
                          <span className="text-muted-foreground text-xs">CNJ: 0000123-45.2022</span>
                        </div>
                      </td>
                      <td className="py-3 font-medium">R$ 2.500,00</td>
                      <td className="py-3 text-sm">15/07/2023</td>
                      <td className="py-3">
                        <Badge variant="outline" className="bg-amber-500/10 text-amber-500">Vence hoje</Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                    
                    <tr className="border-b border-background/30 hover:bg-background/20">
                      <td className="py-3">
                        <div className="flex items-center">
                          <Avatar className="h-8 w-8 bg-background">
                            <AvatarFallback className="text-amber-500">TI</AvatarFallback>
                          </Avatar>
                          <span className="ml-2 font-medium">Tech Inovações</span>
                        </div>
                      </td>
                      <td className="py-3 text-sm">
                        <div className="flex flex-col">
                          <span>Empresarial</span>
                          <span className="text-muted-foreground text-xs">CNJ: 0000875-32.2023</span>
                        </div>
                      </td>
                      <td className="py-3 font-medium">R$ 5.800,00</td>
                      <td className="py-3 text-sm">12/07/2023</td>
                      <td className="py-3">
                        <Badge variant="outline" className="bg-red-500/10 text-red-500">Em atraso</Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                    
                    <tr className="border-b border-background/30 hover:bg-background/20">
                      <td className="py-3">
                        <div className="flex items-center">
                          <Avatar className="h-8 w-8 bg-background">
                            <AvatarFallback className="text-sky-500">JP</AvatarFallback>
                          </Avatar>
                          <span className="ml-2 font-medium">João Pereira</span>
                        </div>
                      </td>
                      <td className="py-3 text-sm">
                        <div className="flex flex-col">
                          <span>Direito Previdenciário</span>
                          <span className="text-muted-foreground text-xs">CNJ: 0000432-78.2023</span>
                        </div>
                      </td>
                      <td className="py-3 font-medium">R$ 1.750,00</td>
                      <td className="py-3 text-sm">22/07/2023</td>
                      <td className="py-3">
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500">Em dia</Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                    
                    <tr className="border-b border-background/30 hover:bg-background/20">
                      <td className="py-3">
                        <div className="flex items-center">
                          <Avatar className="h-8 w-8 bg-background">
                            <AvatarFallback className="text-red-500">CS</AvatarFallback>
                          </Avatar>
                          <span className="ml-2 font-medium">Construções Santos</span>
                        </div>
                      </td>
                      <td className="py-3 text-sm">
                        <div className="flex flex-col">
                          <span>Tributário</span>
                          <span className="text-muted-foreground text-xs">CNJ: 0000654-21.2023</span>
                        </div>
                      </td>
                      <td className="py-3 font-medium">R$ 7.200,00</td>
                      <td className="py-3 text-sm">30/07/2023</td>
                      <td className="py-3">
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500">Em dia</Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Upcoming Deadlines & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
          <Card className="bg-secondary shadow-lg lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-sans font-bold">Prazos próximos</CardTitle>
              <Button variant="link" className="text-accent h-8 p-0">
                Ver calendário
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-3">
                <div className="flex items-center p-3 hover:bg-background/40 rounded-lg border-l-4 border-red-500">
                  <div className="ml-2 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">Audiência - Maria Silva</p>
                      <span className="text-xs text-red-500 font-medium">Hoje</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Processo n° 0000123-45.2022 - 15:30h</p>
                  </div>
                </div>
                
                <div className="flex items-center p-3 hover:bg-background/40 rounded-lg border-l-4 border-amber-500">
                  <div className="ml-2 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">Prazo Recursal - Tech Inovações</p>
                      <span className="text-xs text-amber-500 font-medium">Amanhã</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Processo n° 0000875-32.2023</p>
                  </div>
                </div>
                
                <div className="flex items-center p-3 hover:bg-background/40 rounded-lg border-l-4 border-sky-500">
                  <div className="ml-2 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">Entrega documentos - Construções Santos</p>
                      <span className="text-xs text-sky-500 font-medium">Em 3 dias</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Processo n° 0000654-21.2023</p>
                  </div>
                </div>
                
                <div className="flex items-center p-3 hover:bg-background/40 rounded-lg border-l-4 border-accent">
                  <div className="ml-2 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">Perícia - João Pereira</p>
                      <span className="text-xs text-accent font-medium">Em 5 dias</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Processo n° 0000432-78.2023 - 09:00h</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-secondary shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-sans font-bold">Ações rápidas</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="h-auto py-4 bg-background hover:bg-accent/10 flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent mb-2">
                    <Users className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-medium">Novo cliente</span>
                </Button>
                
                <Button variant="outline" className="h-auto py-4 bg-background hover:bg-accent/10 flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent mb-2">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-medium">Novo processo</span>
                </Button>
                
                <Button variant="outline" className="h-auto py-4 bg-background hover:bg-accent/10 flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent mb-2">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-medium">Agendar</span>
                </Button>
                
                <Button variant="outline" className="h-auto py-4 bg-background hover:bg-accent/10 flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent mb-2">
                    <File className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-medium">Lançar pagto.</span>
                </Button>
                
                <Button variant="outline" className="h-auto py-4 bg-background hover:bg-accent/10 flex flex-col items-center col-span-2">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent mb-2">
                    <PieChart className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-medium">Relatórios</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
