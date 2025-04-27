import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { 
  ChartCard, 
  CustomAreaChart, 
  CustomBarChart, 
  CustomPieChart 
} from "@/components/ui/chart";
import { 
  Calendar, ArrowRightLeft, ArrowUp, ArrowDown, Scale, 
  BarChart3, PieChart, TrendingUp, Users, UserRound, 
  Building2, FolderClosed, FolderArchive, FileTextIcon
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const categoriasJuridicas = [
  { dataKey: "direito_publico", name: "Direito Público", color: "#0ea5e9" },
  { dataKey: "direito_privado", name: "Direito Privado", color: "#8b5cf6" },
  { dataKey: "direito_previdenciario", name: "Direito Previdenciário", color: "#10b981" }
];

const especiesDireito = [
  { dataKey: "direito_previdenciario", name: "Direito Previdenciário", color: "#10b981" },
  { dataKey: "direito_familia", name: "Direito de Família", color: "#8b5cf6" },
  { dataKey: "direito_administrativo", name: "Direito Administrativo", color: "#0ea5e9" },
  { dataKey: "reclamacao_trabalhista", name: "Reclamação Trabalhista", color: "#f59e0b" }
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
};

export function FinancialDashboard() {
  // Consulta dados de estatísticas da dashboard
  const { data: dashboardStats } = useQuery({
    queryKey: ['/api/dashboard/estatisticas'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/estatisticas');
      if (!res.ok) throw new Error('Erro ao carregar estatísticas');
      return res.json();
    },
    refetchInterval: 30000, // Atualiza a cada 30 segundos
    refetchOnWindowFocus: true // Atualiza quando a janela ganha foco
  });

  // Consulta os KPIs financeiros dinâmicos
  const { data: kpisData } = useQuery({
    queryKey: ['/api/financeiro/kpis'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/kpis');
      if (!res.ok) throw new Error('Erro ao carregar KPIs financeiros');
      return res.json();
    },
    refetchInterval: 30000, // Atualiza a cada 30 segundos
    refetchOnWindowFocus: true // Atualiza quando a janela ganha foco
  });
  
  // Buscar dados da distribuição por especialidade da API
  const { data: distribuicaoEspeciesData = [] } = useQuery({
    queryKey: ['/api/financeiro/distribuicao-especies'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/distribuicao-especies');
      if (!res.ok) throw new Error('Erro ao carregar distribuição por especialidade');
      return res.json();
    },
    refetchInterval: 30000, // Atualiza a cada 30 segundos
    refetchOnWindowFocus: true // Atualiza quando a janela ganha foco
  });
  
  // Buscar dados de análise de custo-benefício da API
  const { data: analiseCustoBeneficioData = [] } = useQuery({
    queryKey: ['/api/financeiro/analise-custo-beneficio'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/analise-custo-beneficio');
      if (!res.ok) throw new Error('Erro ao carregar análise de custo-benefício');
      return res.json();
    },
    refetchInterval: 30000, // Atualiza a cada 30 segundos
    refetchOnWindowFocus: true // Atualiza quando a janela ganha foco
  });

  // Mapeamento dos dados recebidos da API para os nomes usados no componente
  const estatisticasFinanceiras = {
    totalValorCausas: kpisData?.valor_total || 0,
    totalPago: kpisData?.total_recebido || 0,
    totalPagamentosPendentes: kpisData?.valor_pendente || 0,
    totalPagamentosAtrasados: kpisData?.valor_atrasado || 0,
    totalProcessos: dashboardStats?.processos?.total || 0
  };

  // Processar dados de distribuição por especialidade
  const distribuicaoEspecialidade = useMemo(() => {
    if (!distribuicaoEspeciesData.length) return [];
    
    // Calcular o valor total para determinar os percentuais
    const valorTotal = distribuicaoEspeciesData.reduce((acc, item) => acc + item.valor_total, 0);
    
    return distribuicaoEspeciesData.map(item => ({
      nome: item.nome,
      valor: item.valor_total,
      percentual: (item.valor_total / valorTotal) * 100
    }));
  }, [distribuicaoEspeciesData]);

  // Consulta dados de eficiência processual por área da API
  const { data: eficienciaEspecialidadeData = [] } = useQuery({
    queryKey: ['/api/financeiro/eficiencia-especialidade'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/eficiencia-especialidade');
      if (!res.ok) throw new Error('Erro ao carregar eficiência por especialidade');
      return res.json();
    },
    refetchInterval: 15000, // Atualiza a cada 15 segundos
    refetchOnWindowFocus: true // Atualiza quando a janela ganha foco
  });

  // Processar dados de eficiência processual
  const eficienciaProcessual = useMemo(() => {
    if (!eficienciaEspecialidadeData.length) return [];
    
    return eficienciaEspecialidadeData.map((item: any) => ({
      area: item.nome,
      taxa_sucesso: Math.round(item.taxa_conversao) || 85,
      media_duracao: item.nome === "Direito Previdenciário" ? 90 : 
                     item.nome === "Direito de Família" ? 120 : 
                     item.nome === "Direito Administrativo" ? 150 : 100,
      custo_beneficio: item.taxa_conversao > 0 ? (item.taxa_conversao / 10) + 5 : 7.5
    }));
  }, [eficienciaEspecialidadeData]);

  // Consulta dados de projeção financeira anual da API
  const { data: projecaoFinanceiraData = [] } = useQuery({
    queryKey: ['/api/financeiro/projecao-anual'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/projecao-anual');
      if (!res.ok) throw new Error('Erro ao carregar projeção financeira anual');
      return res.json();
    },
    refetchInterval: 15000, // Atualiza a cada 15 segundos
    refetchOnWindowFocus: true // Atualiza quando a janela ganha foco
  });

  // Dados para distribuição de valor por espécies do direito (Dados Reais da API)
  const dadosDistribuicaoEspecies = useMemo(() => {
    if (!distribuicaoEspeciesData?.length) return [];
    
    // Usar diretamente os dados da API para exibição
    return distribuicaoEspeciesData.map((item: any) => ({
      name: item.nome,
      valor_total: item.valor_total,
      num_processos: item.num_processos
    }));
  }, [distribuicaoEspeciesData]);

  // Processar dados de análise de custo-benefício
  const custoBeneficioData = useMemo(() => {
    if (!analiseCustoBeneficioData.length) return [];
    
    return analiseCustoBeneficioData.map(item => {
      // Calcular rentabilidade baseada no valor total e honorários
      const rentabilidade = item.honorarios_total > 0 
        ? (item.valor_total / item.honorarios_total).toFixed(1) 
        : 0;
      
      return {
        name: item.especie,
        valor: item.valor_total,
        custo: item.honorarios_total,
        rentabilidade: parseFloat(rentabilidade)
      };
    });
  }, [analiseCustoBeneficioData]);

  // Dados para taxa de sucesso por área (derivados dos dados de eficiência)
  const taxaSucessoData = useMemo(() => {
    if (!eficienciaProcessual.length) {
      return [
        { name: "Carregando...", value: 0 }
      ];
    }
    
    return eficienciaProcessual.map((item: any) => ({
      name: item.area,
      value: item.taxa_sucesso
    }));
  }, [eficienciaProcessual]);

  // Informações de clientes e processos a partir dos dados reais
  const clientesPF = dashboardStats?.clientes?.pf || 3;
  const clientesPJ = dashboardStats?.clientes?.pj || 1;
  const totalProcessos = dashboardStats?.processos?.total || 8;
  const processosPrevidenciarios = dashboardStats?.processos?.por_especialidade?.previdenciario || 6;

  return (
    <div className="space-y-6">
      {/* KPIs Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Valor Total de Causas"
          value={formatCurrency(estatisticasFinanceiras.totalValorCausas)}
          icon={<Scale className="h-5 w-5" />}
          trend={{ value: 12.5, direction: "up" }}
          variant="default"
          description="Total do valor de todas as causas"
        />
        <StatCard
          title="Valor Total Recebido"
          value={formatCurrency(estatisticasFinanceiras.totalPago)}
          icon={<ArrowDown className="h-5 w-5" />}
          trend={{ value: 8.3, direction: "up" }}
          variant="success"
          description="Total de pagamentos confirmados"
        />
        <StatCard
          title="Pagamentos Pendentes"
          value={formatCurrency(estatisticasFinanceiras.totalPagamentosPendentes)}
          icon={<ArrowRightLeft className="h-5 w-5" />}
          trend={{ value: 3.2, direction: "down" }}
          variant="warning"
          description="Total de pagamentos a receber"
        />
        <StatCard
          title="Taxa de Inadimplência"
          value={estatisticasFinanceiras.totalPagamentosAtrasados > 0 
            ? (estatisticasFinanceiras.totalPagamentosAtrasados / estatisticasFinanceiras.totalValorCausas * 100).toFixed(1) + "%" 
            : "0.0%"}
          icon={<Calendar className="h-5 w-5" />}
          trend={{ value: 0, direction: "neutral" }}
          variant="default"
          description="Percentual de pagamentos atrasados"
        />
      </div>

      {/* Estatísticas de Clientes e Processos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <UserRound className="h-5 w-5 mr-2 text-blue-500" />
              Clientes PF
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{clientesPF}</div>
            <p className="text-sm text-muted-foreground">Pessoa Física</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <Building2 className="h-5 w-5 mr-2 text-indigo-500" />
              Clientes PJ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{clientesPJ}</div>
            <p className="text-sm text-muted-foreground">Pessoa Jurídica</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <FolderClosed className="h-5 w-5 mr-2 text-amber-500" />
              Processos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalProcessos}</div>
            <p className="text-sm text-muted-foreground">Total Cadastrados</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <FileTextIcon className="h-5 w-5 mr-2 text-green-500" />
              Previdenciários
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{processosPrevidenciarios}</div>
            <p className="text-sm text-muted-foreground">Direito Previdenciário</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos Principais */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Distribuição por Especialidade */}
        <ChartCard 
          title="Distribuição por Especialidade" 
          description="Valor total por área jurídica"
        >
          <CustomPieChart 
            data={distribuicaoEspecialidade.map(item => ({ 
              name: item.nome, 
              value: item.valor 
            }))} 
            dataKey="value" 
            nameKey="name"
            colors={["#0ea5e9", "#8b5cf6", "#10b981"]}
            innerRadius={60}
            outerRadius={90}
            height={280}
          />
          <div className="mt-6 space-y-3">
            {distribuicaoEspecialidade.map((item, index) => (
              <div key={index} className="flex items-center justify-between border-b pb-2 last:border-0">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ 
                      backgroundColor: index === 0 ? "#0ea5e9" : 
                                       index === 1 ? "#8b5cf6" : 
                                       index === 2 ? "#10b981" : 
                                       index === 3 ? "#f59e0b" : "#6366f1" 
                    }}
                  />
                  <span className="font-medium">{item.nome}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">{formatCurrency(item.valor)}</span>
                  <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-full">
                    {item.percentual.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Projeção Financeira */}
        <ChartCard 
          title="Projeção Financeira Anual" 
          description="Valores previstos vs. realizados"
          className="lg:col-span-2"
        >
          {projecaoFinanceiraData.length > 0 ? (
            <>
              <CustomAreaChart 
                data={projecaoFinanceiraData} 
                xAxisDataKey="mes"
                areas={[
                  { dataKey: "previsto", fill: "rgba(14, 165, 233, 0.2)", stroke: "#0ea5e9" },
                  { dataKey: "realizado", fill: "rgba(139, 92, 246, 0.2)", stroke: "#8b5cf6" }
                ]}
                height={280}
              />
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-sm">Valor Previsto</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                    <span className="text-sm">Valor Realizado</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">Projeção Total:</span>
                  <span className="text-lg font-bold">
                    {formatCurrency(projecaoFinanceiraData.reduce((acc: number, item: any) => acc + item.previsto, 0))}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-[280px]">
              <div className="flex flex-col items-center gap-2">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
                <span className="text-muted-foreground">Carregando dados de projeção...</span>
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Tabs para Análises Detalhadas */}
      <Tabs defaultValue="distribuicao">
        <TabsList className="grid grid-cols-3 w-full max-w-md mb-4">
          <TabsTrigger value="distribuicao">Distribuição</TabsTrigger>
          <TabsTrigger value="eficiencia">Eficiência</TabsTrigger>
          <TabsTrigger value="rentabilidade">Rentabilidade</TabsTrigger>
        </TabsList>
        
        <TabsContent value="distribuicao" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <ChartCard 
              title="Distribuição por Espécies do Direito" 
              description="Valor por categoria jurídica"
            >
              <div className="grid grid-cols-1 gap-4 p-4">
                {dadosDistribuicaoEspecies.map((item, index) => (
                  <div key={index} className="flex flex-col space-y-2">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: 
                            item.name === "Direito Previdenciário" ? "#10b981" :
                            item.name === "Direito de Família" ? "#8b5cf6" :
                            item.name === "Direito Administrativo" ? "#0ea5e9" : "#f59e0b"
                        }}
                      />
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <div className="relative w-full h-16 bg-gray-100 dark:bg-gray-800 rounded-md overflow-hidden">
                      <div 
                        className="absolute top-0 left-0 h-full rounded-md"
                        style={{
                          width: `${(item.valor_total / 47350) * 100}%`,
                          backgroundColor: 
                            item.name === "Direito Previdenciário" ? "#10b981" :
                            item.name === "Direito de Família" ? "#8b5cf6" :
                            item.name === "Direito Administrativo" ? "#0ea5e9" : "#f59e0b"
                        }}
                      />
                      <div className="absolute top-0 right-0 h-full flex items-center p-4">
                        <div className="flex flex-col items-end">
                          <span className="font-bold text-sm">{formatCurrency(item.valor_total)}</span>
                          <span className="text-xs text-muted-foreground">{item.num_processos} processo{item.num_processos !== 1 ? 's' : ''}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>
        </TabsContent>
        
        <TabsContent value="eficiencia" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ChartCard 
              title="Taxa de Sucesso por Área" 
              description="Percentual de processos com êxito"
            >
              <div className="flex flex-col items-center justify-center h-[300px]">
                <CustomPieChart 
                  data={taxaSucessoData} 
                  dataKey="value" 
                  nameKey="name"
                  colors={["#0ea5e9", "#8b5cf6", "#10b981"]}
                  innerRadius={0}
                  outerRadius={100}
                  height={250}
                />
              </div>
            </ChartCard>
            
            <ChartCard 
              title="Métricas de Eficiência" 
              description="Indicadores de performance por área"
            >
              <div className="space-y-4 p-4">
                {eficienciaProcessual.map((item, index) => (
                  <div key={index} className="flex flex-col space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">{item.area}</h4>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        <span className="text-sm font-semibold">{item.custo_beneficio.toFixed(1)}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">Taxa de Sucesso</span>
                        <span className="text-sm font-semibold">{item.taxa_sucesso}%</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">Média de Duração</span>
                        <span className="text-sm font-semibold">{item.media_duracao} dias</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>
        </TabsContent>
        
        <TabsContent value="rentabilidade" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <ChartCard 
              title="Análise de Custo-Benefício" 
              description="Relação entre custo e retorno por especialidade"
            >
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 p-4">
                {custoBeneficioData.map((item, index) => (
                  <Card key={index} className="border-t-4" 
                    style={{ 
                      borderTopColor: 
                        item.name === "Direito Previdenciário" ? "#10b981" : 
                        item.name === "Direito de Família" ? "#8b5cf6" : 
                        item.name === "Direito Administrativo" ? "#0ea5e9" : 
                        "#f59e0b" 
                    }}
                  >
                    <CardHeader className="pb-1">
                      <CardTitle className="text-base font-medium flex items-center gap-2">
                        <div 
                          className="w-2.5 h-2.5 rounded-full" 
                          style={{ 
                            backgroundColor: 
                              item.name === "Direito Previdenciário" ? "#10b981" : 
                              item.name === "Direito de Família" ? "#8b5cf6" : 
                              item.name === "Direito Administrativo" ? "#0ea5e9" : 
                              "#f59e0b" 
                          }}
                        />
                        {item.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Valor Total:</span>
                          <span className="font-medium">{formatCurrency(item.valor)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Honorários:</span>
                          <span className="font-medium">{formatCurrency(item.custo)}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t">
                          <span className="text-sm font-semibold">Rentabilidade:</span>
                          <span className="font-bold text-green-500 px-2 py-0.5 bg-green-50 dark:bg-green-900/20 rounded-full">{item.rentabilidade.toFixed(1)}x</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ChartCard>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}