import { useState } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ChartCard, 
  CustomBarChart, 
  CustomLineChart,
  CustomPieChart
} from "@/components/ui/chart";
import { 
  PieChart,
  Download,
  Filter,
  Share,
  Users,
  Briefcase,
  CreditCard,
  BarChart4,
  TrendingUp,
  Calculator
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Dados de exemplo para os gráficos
const receitasPorTipo = [
  { tipo: "Previdenciário", valor: 535000 },
  { tipo: "Trabalhista", valor: 280000 },
  { tipo: "Cível", valor: 175000 },
  { tipo: "Tributário", valor: 117000 }
];

const receitasMensais = [
  { mes: "Jan", valor: 68000 },
  { mes: "Fev", valor: 72000 },
  { mes: "Mar", valor: 80000 },
  { mes: "Abr", valor: 85000 },
  { mes: "Mai", valor: 92000 },
  { mes: "Jun", valor: 100000 },
  { mes: "Jul", valor: 98000 },
  { mes: "Ago", valor: 95000 },
  { mes: "Set", valor: 110000 },
  { mes: "Out", valor: 115000 },
  { mes: "Nov", valor: 120000 },
  { mes: "Dez", valor: 125000 }
];

const rankingParceiros = [
  { parceiro: "Fernanda Advogados", valor: 85000 },
  { parceiro: "Costa & Associados", valor: 72000 },
  { parceiro: "Pereira Consultoria", valor: 65000 },
  { parceiro: "Silva Advocacia", valor: 58000 },
  { parceiro: "Alves Jurídico", valor: 43000 }
];

const distribuicaoClientes = [
  { tipo: "Pessoa Física", valor: 182 },
  { tipo: "Pessoa Jurídica", valor: 64 }
];

const statusProcessos = [
  { status: "Em andamento", valor: 64 },
  { status: "Aguardando", valor: 41 },
  { status: "Concluídos", valor: 28 },
  { status: "Urgentes", valor: 19 }
];

export default function RelatoriosPage() {
  const [activeTab, setActiveTab] = useState("financeiro");
  const [periodoSelecionado, setPeriodoSelecionado] = useState("ano_atual");

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <PieChart className="h-7 w-7 text-accent" />
                Relatórios
              </h1>
              <p className="text-muted-foreground">Visualize métricas e indicadores de desempenho</p>
            </div>
            <div className="flex items-center gap-3">
              <Select
                defaultValue={periodoSelecionado}
                onValueChange={setPeriodoSelecionado}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Selecione o período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mes_atual">Mês Atual</SelectItem>
                  <SelectItem value="trimestre">Último Trimestre</SelectItem>
                  <SelectItem value="semestre">Último Semestre</SelectItem>
                  <SelectItem value="ano_atual">Ano Atual</SelectItem>
                  <SelectItem value="ano_anterior">Ano Anterior</SelectItem>
                  <SelectItem value="personalizado">Personalizado</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>Exportar</span>
              </Button>
              
              <Button variant="outline" className="flex items-center gap-2">
                <Share className="h-4 w-4" />
                <span>Compartilhar</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Tabs */}
        <div className="mt-6">
          <Tabs defaultValue="financeiro" className="w-full" onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="financeiro">Financeiro</TabsTrigger>
              <TabsTrigger value="processos">Processos</TabsTrigger>
              <TabsTrigger value="clientes">Clientes</TabsTrigger>
              <TabsTrigger value="produtividade">Produtividade</TabsTrigger>
              <TabsTrigger value="custos">CAC e Lucro</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        {/* Financeiro Content */}
        <TabsContent value="financeiro" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="md:col-span-2">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg font-sans">Receita Mensal</CardTitle>
                  <Button variant="ghost" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    <span>Filtrar</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <CustomLineChart 
                  data={receitasMensais} 
                  xAxisDataKey="mes"
                  lines={[
                    { dataKey: "valor", stroke: "#0f9be2", strokeWidth: 2, activeDot: true, type: "monotone" }
                  ]}
                  height={300}
                />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-sans">Distribuição de Receitas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-center mt-4 mb-8">
                  <div className="w-48 h-48">
                    <CustomPieChart 
                      data={receitasPorTipo}
                      dataKey="valor"
                      nameKey="tipo"
                      colors={["#0f9be2", "#28c76f", "#ff9f43", "#ea5455"]}
                      innerRadius={60}
                      outerRadius={90}
                      height={200}
                    />
                    <div className="relative -mt-32 flex items-center justify-center">
                      <div className="text-center">
                        <span className="text-2xl font-bold">R$ 1.10M</span>
                        <p className="text-xs text-muted-foreground">Total</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3 mt-12">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-accent mr-3"></div>
                      <span>Previdenciário</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">R$ 535.000</span>
                      <span className="text-muted-foreground text-sm ml-2">48%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-emerald-500 mr-3"></div>
                      <span>Trabalhista</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">R$ 280.000</span>
                      <span className="text-muted-foreground text-sm ml-2">25%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-amber-500 mr-3"></div>
                      <span>Cível</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">R$ 175.000</span>
                      <span className="text-muted-foreground text-sm ml-2">16%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-red-500 mr-3"></div>
                      <span>Tributário</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">R$ 117.000</span>
                      <span className="text-muted-foreground text-sm ml-2">11%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ChartCard title="Ranking de Parceiros">
              <CustomBarChart 
                data={rankingParceiros} 
                xAxisDataKey="parceiro"
                bars={[
                  { dataKey: "valor", fill: "#0f9be2" }
                ]}
                height={300}
              />
            </ChartCard>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-sans">Resumo Financeiro</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-secondary">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                        <TrendingUp className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Receita Total (2023)</p>
                        <p className="text-xl font-bold">R$ 1.107.000</p>
                      </div>
                      <div className="text-emerald-500 font-medium flex items-center">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M10 4V16M10 4L5 9M10 4L15 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>12.4%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 rounded-lg bg-secondary">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-background flex items-center justify-center text-muted-foreground">
                        <BarChart4 className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Despesas Totais (2023)</p>
                        <p className="text-xl font-bold">R$ 601.000</p>
                      </div>
                      <div className="text-amber-500 font-medium flex items-center">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M10 16V4M10 16L5 11M10 16L15 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>5.8%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                        <Calculator className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Lucro Líquido (2023)</p>
                        <p className="text-xl font-bold text-emerald-500">R$ 506.000</p>
                      </div>
                      <div className="text-emerald-500 font-medium flex items-center">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M10 4V16M10 4L5 9M10 4L15 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>18.7%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 rounded-lg bg-secondary">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-background flex items-center justify-center text-muted-foreground">
                        <CreditCard className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Ticket Médio</p>
                        <p className="text-xl font-bold">R$ 8.940</p>
                      </div>
                      <div className="text-emerald-500 font-medium flex items-center">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M10 4V16M10 4L5 9M10 4L15 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>3.2%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Processos Content */}
        <TabsContent value="processos" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="md:col-span-2">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg font-sans">Status dos Processos</CardTitle>
                  <Button variant="ghost" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    <span>Filtrar</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center my-4">
                  <div className="w-64 h-64">
                    <CustomPieChart 
                      data={statusProcessos}
                      dataKey="valor"
                      nameKey="status"
                      colors={["#0f9be2", "#ff9f43", "#28c76f", "#ea5455"]}
                      innerRadius={70}
                      outerRadius={100}
                      height={270}
                    />
                    <div className="relative -mt-44 flex items-center justify-center">
                      <div className="text-center">
                        <span className="text-3xl font-bold">152</span>
                        <p className="text-xs text-muted-foreground">Total</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
                  <div className="p-3 bg-secondary rounded-lg">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-accent mr-2"></div>
                      <span className="text-sm">Em andamento</span>
                    </div>
                    <p className="text-lg font-bold mt-1">64</p>
                  </div>
                  
                  <div className="p-3 bg-secondary rounded-lg">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-amber-500 mr-2"></div>
                      <span className="text-sm">Aguardando</span>
                    </div>
                    <p className="text-lg font-bold mt-1">41</p>
                  </div>
                  
                  <div className="p-3 bg-secondary rounded-lg">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></div>
                      <span className="text-sm">Concluídos</span>
                    </div>
                    <p className="text-lg font-bold mt-1">28</p>
                  </div>
                  
                  <div className="p-3 bg-secondary rounded-lg">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                      <span className="text-sm">Urgentes</span>
                    </div>
                    <p className="text-lg font-bold mt-1">19</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-sans">Processos por Tipo</CardTitle>
              </CardHeader>
              <CardContent>
                <CustomBarChart 
                  data={[
                    { tipo: "Previdenciário", quantidade: 58 },
                    { tipo: "Trabalhista", quantidade: 42 },
                    { tipo: "Civil", quantidade: 28 },
                    { tipo: "Tributário", quantidade: 15 },
                    { tipo: "Empresarial", quantidade: 9 }
                  ]} 
                  xAxisDataKey="tipo"
                  bars={[
                    { dataKey: "quantidade", fill: "#0f9be2" }
                  ]}
                  height={300}
                />
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-sans">Tempo Médio por Fase</CardTitle>
              </CardHeader>
              <CardContent>
                <CustomBarChart 
                  data={[
                    { fase: "Inicial", dias: 15 },
                    { fase: "Instrução", dias: 45 },
                    { fase: "Perícia", dias: 30 },
                    { fase: "Sentença", dias: 60 },
                    { fase: "Recurso", dias: 90 }
                  ]} 
                  xAxisDataKey="fase"
                  bars={[
                    { dataKey: "dias", fill: "#ff9f43" }
                  ]}
                  height={300}
                />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-sans">Resultado dos Processos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center my-4">
                  <div className="w-48 h-48">
                    <CustomPieChart 
                      data={[
                        { resultado: "Ganho Total", valor: 42 },
                        { resultado: "Ganho Parcial", valor: 23 },
                        { resultado: "Acordo", valor: 18 },
                        { resultado: "Perda", valor: 8 }
                      ]}
                      dataKey="valor"
                      nameKey="resultado"
                      colors={["#28c76f", "#0f9be2", "#ff9f43", "#ea5455"]}
                      innerRadius={0}
                      outerRadius={80}
                      height={200}
                    />
                  </div>
                </div>
                
                <div className="space-y-3 mt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-emerald-500 mr-3"></div>
                      <span>Ganho Total</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">42</span>
                      <span className="text-muted-foreground text-sm ml-2">46%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-accent mr-3"></div>
                      <span>Ganho Parcial</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">23</span>
                      <span className="text-muted-foreground text-sm ml-2">25%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-amber-500 mr-3"></div>
                      <span>Acordo</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">18</span>
                      <span className="text-muted-foreground text-sm ml-2">20%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-red-500 mr-3"></div>
                      <span>Perda</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">8</span>
                      <span className="text-muted-foreground text-sm ml-2">9%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Clientes Content */}
        <TabsContent value="clientes" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-sans">Perfil dos Clientes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center my-4">
                  <div className="w-48 h-48">
                    <CustomPieChart 
                      data={distribuicaoClientes}
                      dataKey="valor"
                      nameKey="tipo"
                      colors={["#0f9be2", "#28c76f"]}
                      innerRadius={0}
                      outerRadius={80}
                      height={200}
                    />
                  </div>
                </div>
                
                <div className="space-y-3 mt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-accent mr-3"></div>
                      <span>Pessoa Física</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">182</span>
                      <span className="text-muted-foreground text-sm ml-2">74%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-emerald-500 mr-3"></div>
                      <span>Pessoa Jurídica</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">64</span>
                      <span className="text-muted-foreground text-sm ml-2">26%</span>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-border mt-4">
                    <p className="text-sm font-medium">Total de Clientes: 246</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="md:col-span-2">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg font-sans">Origem dos Clientes</CardTitle>
                  <Button variant="ghost" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    <span>Filtrar</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <CustomBarChart 
                  data={[
                    { origem: "Indicação", quantidade: 95 },
                    { origem: "Site", quantidade: 58 },
                    { origem: "Redes Sociais", quantidade: 42 },
                    { origem: "Parceiros", quantidade: 35 },
                    { origem: "Google", quantidade: 16 }
                  ]} 
                  xAxisDataKey="origem"
                  bars={[
                    { dataKey: "quantidade", fill: "#0f9be2" }
                  ]}
                  height={300}
                />
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-sans">Clientes por Região</CardTitle>
              </CardHeader>
              <CardContent>
                <CustomPieChart 
                  data={[
                    { regiao: "São Paulo (Capital)", valor: 98 },
                    { regiao: "Grande São Paulo", valor: 65 },
                    { regiao: "Interior SP", valor: 45 },
                    { regiao: "Outros Estados", valor: 38 }
                  ]}
                  dataKey="valor"
                  nameKey="regiao"
                  colors={["#0f9be2", "#28c76f", "#ff9f43", "#ea5455"]}
                  innerRadius={60}
                  outerRadius={90}
                  height={300}
                />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-sans">Novos Clientes (Mensal)</CardTitle>
              </CardHeader>
              <CardContent>
                <CustomLineChart 
                  data={[
                    { mes: "Jan", quantidade: 12 },
                    { mes: "Fev", quantidade: 15 },
                    { mes: "Mar", quantidade: 18 },
                    { mes: "Abr", quantidade: 14 },
                    { mes: "Mai", quantidade: 16 },
                    { mes: "Jun", quantidade: 22 },
                    { mes: "Jul", quantidade: 19 },
                    { mes: "Ago", quantidade: 20 },
                    { mes: "Set", quantidade: 25 },
                    { mes: "Out", quantidade: 28 },
                    { mes: "Nov", quantidade: 24 },
                    { mes: "Dez", quantidade: 21 }
                  ]} 
                  xAxisDataKey="mes"
                  lines={[
                    { dataKey: "quantidade", stroke: "#0f9be2", strokeWidth: 2, activeDot: true, type: "monotone" }
                  ]}
                  height={300}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Produtividade Content */}
        <TabsContent value="produtividade" className="mt-6 space-y-6">
          {/* Conteúdo da aba de produtividade - a ser implementado */}
          <Card>
            <CardHeader>
              <CardTitle>Produtividade da Equipe</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-center py-10 text-muted-foreground">
                Dados de produtividade serão implementados na próxima fase.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* CAC e Lucro Content */}
        <TabsContent value="custos" className="mt-6 space-y-6">
          {/* Conteúdo da aba de CAC e Lucro - a ser implementado */}
          <Card>
            <CardHeader>
              <CardTitle>CAC e Análise de Lucro</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-center py-10 text-muted-foreground">
                Análises de CAC (Custo de Aquisição de Clientes) e lucro serão implementadas na próxima fase.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </main>
    </div>
  );
}