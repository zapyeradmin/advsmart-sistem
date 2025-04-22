import { useState } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { 
  ChartCard, 
  CustomAreaChart,
  CustomBarChart
} from "@/components/ui/chart";
import { 
  BanknoteIcon,
  Plus,
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Wallet,
  Calculator,
  CreditCard,
  Calendar,
  ChevronRight,
  AlertTriangle
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

// Sample data for charts (will be replaced with real data from API)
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

const pagamentosPorCategoria = [
  { categoria: "Trabalhista", valor: 45000 },
  { categoria: "Previdenciário", valor: 68000 },
  { categoria: "Civil", valor: 32000 },
  { categoria: "Tributário", valor: 28000 },
  { categoria: "Empresarial", valor: 55000 }
];

export default function FinanceiroPage() {
  const [activeTab, setActiveTab] = useState("visao_geral");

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
                Financeiro
              </h1>
              <p className="text-muted-foreground">Gerencie receitas, despesas e acompanhe o fluxo financeiro</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>Exportar</span>
              </Button>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                <span>Nova Transação</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Tabs */}
        <div className="mt-6">
          <Tabs defaultValue="visao_geral" className="w-full" onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="visao_geral">Visão Geral</TabsTrigger>
              <TabsTrigger value="receitas">Receitas</TabsTrigger>
              <TabsTrigger value="despesas">Despesas</TabsTrigger>
              <TabsTrigger value="contas_receber">Contas a Receber</TabsTrigger>
              <TabsTrigger value="fluxo_caixa">Fluxo de Caixa</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        {/* Visão Geral Content */}
        <TabsContent value="visao_geral" className="mt-6 space-y-6">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Receita Total"
              value="R$ 1.107.000"
              icon={<TrendingUp className="h-4 w-4" />}
              trend={{ value: 12.4, direction: "up" }}
              variant="success"
            />
            
            <StatCard
              title="Despesas"
              value="R$ 601.000"
              icon={<TrendingDown className="h-4 w-4" />}
              trend={{ value: 5.2, direction: "down" }}
              variant="default"
            />
            
            <StatCard
              title="Lucro Líquido"
              value="R$ 506.000"
              icon={<DollarSign className="h-4 w-4" />}
              trend={{ value: 18.7, direction: "up" }}
              variant="success"
            />
            
            <StatCard
              title="Inadimplência"
              value="R$ 32.780"
              icon={<AlertTriangle className="h-4 w-4" />}
              trend={{ value: 3.2, direction: "down" }}
              variant="warning"
              footer={
                <div className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center">
                      <div className="w-2 h-2 rounded-full bg-amber-500 mr-1"></div>
                      <span className="text-muted-foreground">A vencer</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-2 h-2 rounded-full bg-red-500 mr-1"></div>
                      <span className="text-muted-foreground">Atrasados</span>
                    </div>
                  </div>
                </div>
              }
            />
          </div>
          
          {/* Financial Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <ChartCard 
              title="Receitas x Despesas" 
              description="Desempenho financeiro dos últimos 12 meses"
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
            
            <ChartCard title="Pagamentos por Categoria">
              <CustomBarChart 
                data={pagamentosPorCategoria} 
                xAxisDataKey="categoria"
                bars={[
                  { dataKey: "valor", fill: "#0f9be2" }
                ]}
                height={260}
              />
            </ChartCard>
          </div>
          
          {/* Recent Transactions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-sans">Transações Recentes</CardTitle>
              <Button variant="link" className="text-accent h-8 p-0">
                Ver todas
              </Button>
            </CardHeader>
            <CardContent className="pt-3">
              <div className="space-y-4">
                <TransacaoItem 
                  descricao="Pagamento - Processo #12345"
                  cliente="Maria Silva"
                  tipo="receita"
                  valor={15000}
                  data="22/04/2023"
                  status="confirmado"
                />
                
                <TransacaoItem 
                  descricao="Honorários - Processo #23456"
                  cliente="João Pereira"
                  tipo="receita"
                  valor={8500}
                  data="18/04/2023"
                  status="confirmado"
                />
                
                <TransacaoItem 
                  descricao="Aluguel do Escritório"
                  cliente="Imobiliária Central"
                  tipo="despesa"
                  valor={4800}
                  data="15/04/2023"
                  status="confirmado"
                />
                
                <TransacaoItem 
                  descricao="Folha de Pagamento"
                  cliente="Funcionários"
                  tipo="despesa"
                  valor={22500}
                  data="10/04/2023"
                  status="confirmado"
                />
                
                <TransacaoItem 
                  descricao="Parcela 2/6 - Processo #34567"
                  cliente="Tech Inovações Ltda"
                  tipo="receita"
                  valor={12500}
                  data="05/04/2023"
                  status="pendente"
                />
              </div>
            </CardContent>
          </Card>
          
          {/* Alerts */}
          <Card className="bg-amber-500/5 border-amber-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-sans text-amber-500 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Alertas Financeiros
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-3 space-y-3">
              <div className="p-3 bg-background rounded-lg flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-medium">3 pagamentos vencendo hoje</p>
                    <p className="text-sm text-muted-foreground">Total: R$ 18.500,00</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="gap-1">
                  <span>Ver</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="p-3 bg-background rounded-lg flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                    <Calculator className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-medium">7 parcelas pendentes este mês</p>
                    <p className="text-sm text-muted-foreground">Total: R$ 42.800,00</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="gap-1">
                  <span>Ver</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="p-3 bg-background rounded-lg flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                    <Wallet className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-medium">5 pagamentos em atraso</p>
                    <p className="text-sm text-muted-foreground">Total: R$ 32.780,00</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="gap-1">
                  <span>Ver</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Receitas Content */}
        <TabsContent value="receitas" className="mt-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Receitas</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">Filtrar</Button>
              <Button size="sm">Nova Receita</Button>
            </div>
          </div>
          
          <Card>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 divide-y divide-background">
                <TransacaoItem 
                  descricao="Pagamento - Processo #12345"
                  cliente="Maria Silva"
                  tipo="receita"
                  valor={15000}
                  data="22/04/2023"
                  status="confirmado"
                />
                
                <TransacaoItem 
                  descricao="Honorários - Processo #23456"
                  cliente="João Pereira"
                  tipo="receita"
                  valor={8500}
                  data="18/04/2023"
                  status="confirmado"
                />
                
                <TransacaoItem 
                  descricao="Parcela 2/6 - Processo #34567"
                  cliente="Tech Inovações Ltda"
                  tipo="receita"
                  valor={12500}
                  data="05/04/2023"
                  status="pendente"
                />
                
                <TransacaoItem 
                  descricao="Processo #45678 - Inicial"
                  cliente="Ana Costa"
                  tipo="receita"
                  valor={7500}
                  data="30/03/2023"
                  status="confirmado"
                />
                
                <TransacaoItem 
                  descricao="Honorários de Sucesso - Processo #56789"
                  cliente="Comércio Paulista Ltda"
                  tipo="receita"
                  valor={35000}
                  data="25/03/2023"
                  status="confirmado"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Despesas Content */}
        <TabsContent value="despesas" className="mt-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Despesas</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">Filtrar</Button>
              <Button size="sm">Nova Despesa</Button>
            </div>
          </div>
          
          <Card>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 divide-y divide-background">
                <TransacaoItem 
                  descricao="Aluguel do Escritório"
                  cliente="Imobiliária Central"
                  tipo="despesa"
                  valor={4800}
                  data="15/04/2023"
                  status="confirmado"
                />
                
                <TransacaoItem 
                  descricao="Folha de Pagamento"
                  cliente="Funcionários"
                  tipo="despesa"
                  valor={22500}
                  data="10/04/2023"
                  status="confirmado"
                />
                
                <TransacaoItem 
                  descricao="Internet e Telefonia"
                  cliente="Telecom Brasil"
                  tipo="despesa"
                  valor={850}
                  data="08/04/2023"
                  status="confirmado"
                />
                
                <TransacaoItem 
                  descricao="Materiais de Escritório"
                  cliente="Papelaria Express"
                  tipo="despesa"
                  valor={1280}
                  data="05/04/2023"
                  status="confirmado"
                />
                
                <TransacaoItem 
                  descricao="Software Jurídico"
                  cliente="LegalTech Solutions"
                  tipo="despesa"
                  valor={3500}
                  data="01/04/2023"
                  status="confirmado"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Contas a Receber Content */}
        <TabsContent value="contas_receber" className="mt-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Contas a Receber</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">Filtrar</Button>
              <Button size="sm">Registrar Pagamento</Button>
            </div>
          </div>
          
          <Card>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 divide-y divide-background">
                <TransacaoItem 
                  descricao="Parcela 2/6 - Processo #34567"
                  cliente="Tech Inovações Ltda"
                  tipo="receita"
                  valor={12500}
                  data="05/04/2023"
                  status="pendente"
                />
                
                <TransacaoItem 
                  descricao="Parcela 3/4 - Processo #67890"
                  cliente="Marcos Oliveira"
                  tipo="receita"
                  valor={5750}
                  data="12/04/2023"
                  status="pendente"
                />
                
                <TransacaoItem 
                  descricao="Honorários Finais - Processo #78901"
                  cliente="Construtora Moderno Ltda"
                  tipo="receita"
                  valor={18000}
                  data="18/04/2023"
                  status="pendente"
                />
                
                <TransacaoItem 
                  descricao="Parcela 1/3 - Processo #89012"
                  cliente="Pedro Almeida"
                  tipo="receita"
                  valor={3800}
                  data="22/04/2023"
                  status="pendente"
                />
                
                <TransacaoItem 
                  descricao="Consultoria Jurídica"
                  cliente="Farmácias Saúde Total"
                  tipo="receita"
                  valor={4500}
                  data="30/04/2023"
                  status="pendente"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Fluxo de Caixa Content */}
        <TabsContent value="fluxo_caixa" className="mt-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Fluxo de Caixa</h2>
            <div className="flex gap-2">
              <select className="border border-input bg-background px-3 py-1 rounded-md text-sm">
                <option>Janeiro/2023</option>
                <option>Fevereiro/2023</option>
                <option>Março/2023</option>
                <option selected>Abril/2023</option>
              </select>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-accent/5 border-accent/20">
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Entradas</p>
                    <h3 className="text-2xl font-bold mt-1 text-accent">R$ 92.350</h3>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-background border-border">
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Saídas</p>
                    <h3 className="text-2xl font-bold mt-1">R$ 52.780</h3>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-border flex items-center justify-center text-muted-foreground">
                    <TrendingDown className="h-4 w-4" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-emerald-500/5 border-emerald-500/20">
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Saldo</p>
                    <h3 className="text-2xl font-bold mt-1 text-emerald-500">R$ 39.570</h3>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                    <CreditCard className="h-4 w-4" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-lg font-sans">Fluxo de Caixa - Abril/2023</CardTitle>
            </CardHeader>
            <CardContent>
              <CustomAreaChart 
                data={[
                  { dia: "01/04", saldo: 28000 },
                  { dia: "05/04", saldo: 32000 },
                  { dia: "10/04", saldo: 15000 },
                  { dia: "15/04", saldo: 22000 },
                  { dia: "20/04", saldo: 34000 },
                  { dia: "25/04", saldo: 42000 },
                  { dia: "30/04", saldo: 39570 }
                ]} 
                xAxisDataKey="dia"
                areas={[
                  { dataKey: "saldo", fill: "rgba(15, 155, 226, 0.1)", stroke: "#0f9be2" }
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </main>
    </div>
  );
}

// Componente para itens de transação 
interface TransacaoItemProps {
  descricao: string;
  cliente: string;
  tipo: "receita" | "despesa";
  valor: number;
  data: string;
  status: "confirmado" | "pendente" | "atrasado";
}

function TransacaoItem({ descricao, cliente, tipo, valor, data, status }: TransacaoItemProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 hover:bg-secondary/50 transition-colors">
      <div className="flex items-center gap-3">
        <Avatar className={`h-10 w-10 ${tipo === "receita" ? "bg-emerald-500/10" : "bg-red-500/10"}`}>
          <AvatarFallback className={tipo === "receita" ? "text-emerald-500" : "text-red-500"}>
            {tipo === "receita" ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="font-medium">{descricao}</div>
          <div className="text-sm text-muted-foreground">{cliente}</div>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className={`font-medium ${tipo === "receita" ? "text-emerald-500" : "text-red-500"}`}>
            {tipo === "receita" ? "+" : "-"} R$ {valor.toLocaleString('pt-BR')}
          </div>
          <div className="text-sm text-muted-foreground">{data}</div>
        </div>
        
        <Badge 
          variant="outline" 
          className={
            status === "confirmado" 
              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
              : status === "pendente" 
                ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                : "bg-red-500/10 text-red-500 border-red-500/20"
          }
        >
          {status === "confirmado" ? "Confirmado" : status === "pendente" ? "Pendente" : "Atrasado"}
        </Badge>
      </div>
    </div>
  );
}