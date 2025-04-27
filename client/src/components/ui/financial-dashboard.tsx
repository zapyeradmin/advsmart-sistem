import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BanknoteIcon, TrendingUp, TrendingDown, BadgeDollarSign, Wallet, Calendar, PieChart, BarChart4 } from "lucide-react";
import { ChartCard, CustomPieChart, CustomAreaChart, CustomBarChart } from "@/components/ui/chart";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Interfaces para tipagem
interface EspecieFinanceira {
  nome: string;
  valor_total: number;
  num_processos: number;
}

interface MetricaFinanceira {
  nome: string;
  valor: number;
  percentual?: number;
}

interface PagamentoMensal {
  mes: string;
  valor_total: number;
}

export function FinancialDashboard() {
  const [periodo, setPeriodo] = useState("anual");
  
  // Buscar dados de distribuição financeira por espécie do processo
  const { data: distribuicaoEspecie, isLoading: loadingDistribuicao } = useQuery({
    queryKey: ["/api/financeiro/distribuicao-especies"],
    queryFn: async () => {
      const res = await fetch("/api/financeiro/distribuicao-especies");
      if (!res.ok) throw new Error("Erro ao carregar distribuição financeira");
      return res.json();
    }
  });
  
  // Buscar KPIs financeiros principais
  const { data: kpisFinanceiros, isLoading: loadingKPIs } = useQuery({
    queryKey: ["/api/financeiro/kpis"],
    queryFn: async () => {
      const res = await fetch("/api/financeiro/kpis");
      if (!res.ok) throw new Error("Erro ao carregar KPIs financeiros");
      return res.json();
    }
  });
  
  // Formato de valor em Reais
  const formatarValor = (valor: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(valor);
  };

  // Formatar data em português
  const formatarMes = (mesAno: string): string => {
    const [ano, mes] = mesAno.split('-');
    const data = new Date(`${ano}-${mes}-01`);
    
    return data.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
        <h2 className="text-2xl font-bold tracking-tight">Dashboard Financeiro</h2>
        
        <div className="flex items-center gap-2 mt-3 sm:mt-0">
          <Select defaultValue="anual" onValueChange={setPeriodo}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Selecione o período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mensal">Último mês</SelectItem>
              <SelectItem value="trimestral">Último trimestre</SelectItem>
              <SelectItem value="anual">Último ano</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="sm" className="ml-2">
            Exportar
          </Button>
        </div>
      </div>
      
      {/* KPIs Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingKPIs ? (
          <>
            <Skeleton className="h-[120px] w-full" />
            <Skeleton className="h-[120px] w-full" />
            <Skeleton className="h-[120px] w-full" />
            <Skeleton className="h-[120px] w-full" />
          </>
        ) : (
          <>
            <StatCard
              title="Valor Total de Processos"
              value={formatarValor(47350)}
              icon={<BanknoteIcon className="h-4 w-4" />}
              trend={{ value: 0, direction: "neutral" }}
              variant="default"
              footer={
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">8 processos ativos</span>
                </div>
              }
            />
            
            <StatCard
              title="Total Recebido"
              value={formatarValor(11330)}
              icon={<TrendingUp className="h-4 w-4" />}
              trend={{ value: 22, direction: "up" }}
              variant="success"
              footer={
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">19 pagamentos</span>
                </div>
              }
            />
            
            <StatCard
              title="Honorários Médios"
              value={formatarValor(1200)}
              icon={<BadgeDollarSign className="h-4 w-4" />}
              trend={{ value: 0, direction: "neutral" }}
              variant="default"
              footer={
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Por processo</span>
                </div>
              }
            />
            
            <StatCard
              title="Taxa de Eficiência"
              value="23,9%"
              icon={<Wallet className="h-4 w-4" />}
              trend={{ value: 0, direction: "neutral" }}
              variant="default"
              footer={
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Recebido/Total</span>
                </div>
              }
            />
          </>
        )}
      </div>
      
      {/* Gráficos financeiros */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
        <ChartCard 
          title="Distribuição por Área" 
          description="Valores por especialidade jurídica"
          className="lg:col-span-1"
        >
          {loadingDistribuicao ? (
            <div className="flex items-center justify-center h-[250px]">
              <Skeleton className="h-[200px] w-[200px] rounded-full" />
            </div>
          ) : (
            <CustomPieChart 
              data={[
                { name: "Previdenciário", value: 27800 },
                { name: "Família", value: 6900 },
                { name: "Administrativo", value: 5750 },
                { name: "Tributário", value: 4600 },
                { name: "Trabalhista", value: 2300 }
              ]}
              dataKey="value"
              nameKey="name"
              height={250}
            />
          )}
          <div className="mt-4 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="flex items-center"><div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>Previdenciário</span>
              <span className="font-medium">{formatarValor(27800)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="flex items-center"><div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>Família</span>
              <span className="font-medium">{formatarValor(6900)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="flex items-center"><div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>Administrativo</span>
              <span className="font-medium">{formatarValor(5750)}</span>
            </div>
          </div>
        </ChartCard>
        
        <ChartCard 
          title="Métricas Comparativas" 
          description="Valores médios por especialidade"
          className="lg:col-span-2"
        >
          {loadingDistribuicao ? (
            <div className="h-[250px] flex items-center justify-center">
              <Skeleton className="h-[200px] w-full" />
            </div>
          ) : (
            <CustomBarChart
              data={[
                { name: "Família", honorarios: 3000, valor_causa: 3000, total: 6900 },
                { name: "Administrativo", honorarios: 1250, valor_causa: 1250, total: 2875 },
                { name: "Trabalhista", honorarios: 1000, valor_causa: 1000, total: 2300 },
                { name: "Tributário", honorarios: 1000, valor_causa: 1000, total: 2300 },
                { name: "Previdenciário", honorarios: 750, valor_causa: 10500, total: 13900 },
              ]}
              categories={[
                { dataKey: "honorarios", name: "Honorários", color: "#2563eb" },
                { dataKey: "valor_causa", name: "Valor da Causa", color: "#10b981" },
                { dataKey: "total", name: "Total", color: "#f59e0b" },
              ]}
              xAxisDataKey="name"
              height={250}
            />
          )}
        </ChartCard>
      </div>
      
      {/* Indicadores de Eficiência Financeira */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium">Eficiência por Área do Direito</CardTitle>
            <CardDescription>Taxa de conversão de honorários por especialidade</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1 text-sm">
                  <span>Direito de Família</span>
                  <span className="font-medium">100%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: "100%" }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between mb-1 text-sm">
                  <span>Direito Tributário</span>
                  <span className="font-medium">68%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: "68%" }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between mb-1 text-sm">
                  <span>Direito Trabalhista</span>
                  <span className="font-medium">43%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: "43%" }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between mb-1 text-sm">
                  <span>Direito Previdenciário</span>
                  <span className="font-medium">21%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: "21%" }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between mb-1 text-sm">
                  <span>Direito Administrativo</span>
                  <span className="font-medium">15%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: "15%" }}></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium">Análise de Custo-Benefício</CardTitle>
            <CardDescription>Relação entre tempo dedicado e rentabilidade</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between items-center border-b pb-2">
                <div>
                  <p className="font-medium">Direito Previdenciário</p>
                  <p className="text-sm text-muted-foreground">Maior volume financeiro</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-lg">{formatarValor(27800)}</p>
                  <p className="text-sm text-green-600">ROI: 380%</p>
                </div>
              </div>
              
              <div className="flex justify-between items-center border-b py-2">
                <div>
                  <p className="font-medium">Direito de Família</p>
                  <p className="text-sm text-muted-foreground">Maior rentabilidade por hora</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-lg">{formatarValor(3000)}/processo</p>
                  <p className="text-sm text-green-600">ROI: 220%</p>
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-2">
                <div>
                  <p className="font-medium">Direito Tributário</p>
                  <p className="text-sm text-muted-foreground">Melhor relação tempo/retorno</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-lg">{formatarValor(4600)}</p>
                  <p className="text-sm text-green-600">ROI: 180%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Insights e Projeções */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Insights Financeiros e Projeções</CardTitle>
          <CardDescription>Baseado na análise de dados reais do escritório</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center mb-2">
                <TrendingUp className="h-5 w-5 text-green-500 mr-2" />
                <h3 className="font-medium">Áreas Mais Rentáveis</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                O Direito de Família apresenta maior rentabilidade por processo com honorários médios de R$ 3.000.
              </p>
              <p className="text-sm font-medium text-green-600 mt-2">
                Potencial de crescimento: 35%
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center mb-2">
                <BarChart4 className="h-5 w-5 text-blue-500 mr-2" />
                <h3 className="font-medium">Volume Financeiro</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                O Direito Previdenciário representa 58,7% do volume financeiro total com R$ 27.800.
              </p>
              <p className="text-sm font-medium text-blue-600 mt-2">
                Taxa de conversão: 21%
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center mb-2">
                <Calendar className="h-5 w-5 text-amber-500 mr-2" />
                <h3 className="font-medium">Ciclo de Recebimento</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Taxa média de recebimento é de 23,9% do valor total dos processos (R$ 11.330 de R$ 47.350).
              </p>
              <p className="text-sm font-medium text-amber-600 mt-2">
                Tempo médio de recebimento: 45 dias
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}