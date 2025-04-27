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
  { tipo: "Direito Previdenciário", valor: 280000 },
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
        
        {/* Tabs e conteúdo */}
        <div className="mt-6">
          <Tabs defaultValue="financeiro" onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="financeiro">Financeiro</TabsTrigger>
              <TabsTrigger value="processos">Processos</TabsTrigger>
              <TabsTrigger value="clientes">Clientes</TabsTrigger>
              <TabsTrigger value="produtividade">Produtividade</TabsTrigger>
              <TabsTrigger value="custos">CAC e Lucro</TabsTrigger>
            </TabsList>
            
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
                          <span>Direito Previdenciário</span>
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
                            <p className="text-xs text-muted-foreground">Total de Processos</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-accent"></div>
                        <div className="flex-1">
                          <div className="text-xs text-muted-foreground">Em andamento</div>
                          <div className="font-medium">64 (42%)</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                        <div className="flex-1">
                          <div className="text-xs text-muted-foreground">Aguardando</div>
                          <div className="font-medium">41 (27%)</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                        <div className="flex-1">
                          <div className="text-xs text-muted-foreground">Concluídos</div>
                          <div className="font-medium">28 (18%)</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <div className="flex-1">
                          <div className="text-xs text-muted-foreground">Urgentes</div>
                          <div className="font-medium">19 (13%)</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Tipos de Processo</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span>Previdenciário</span>
                          <span className="font-medium">68 (45%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full bg-accent rounded-full" style={{ width: "45%" }}></div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span>Direito Previdenciário</span>
                          <span className="font-medium">41 (27%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: "27%" }}></div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span>Cível</span>
                          <span className="font-medium">25 (16%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full" style={{ width: "16%" }}></div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span>Tributário</span>
                          <span className="font-medium">18 (12%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full bg-red-500 rounded-full" style={{ width: "12%" }}></div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-6 pt-4 border-t">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="text-sm">
                            <div className="text-muted-foreground">Tempo Médio de Conclusão</div>
                            <div className="font-medium">6.8 meses</div>
                          </div>
                          <div className="text-sm">
                            <div className="text-muted-foreground">Valor Médio da Causa</div>
                            <div className="font-medium">R$ 98.500</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-sans">Comparativo de Prazos</CardTitle>
                    <Button variant="ghost" size="sm">
                      <Filter className="h-4 w-4 mr-2" />
                      <span>Filtrar</span>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6 mt-4">
                    <div className="p-4 bg-secondary rounded-lg">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h3 className="font-medium text-lg flex items-center gap-2">
                            <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                              <Briefcase className="h-3 w-3" />
                            </div>
                            <span>Processos de Direito Previdenciário</span>
                          </h3>
                        </div>
                        <div className="text-sm text-muted-foreground">41 processos</div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between items-center text-sm mb-1">
                            <span>Tempo Médio Planejado</span>
                            <span className="font-medium">8 meses</span>
                          </div>
                          <div className="h-2 rounded-full bg-background overflow-hidden">
                            <div className="h-full bg-accent rounded-full" style={{ width: "100%" }}></div>
                          </div>
                        </div>
                        
                        <div>
                          <div className="flex justify-between items-center text-sm mb-1">
                            <span>Tempo Médio Real</span>
                            <span className="font-medium">9.2 meses</span>
                          </div>
                          <div className="h-2 rounded-full bg-background overflow-hidden">
                            <div className="h-full bg-amber-500 rounded-full" style={{ width: "115%" }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-secondary rounded-lg">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h3 className="font-medium text-lg flex items-center gap-2">
                            <div className="h-6 w-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                              <Briefcase className="h-3 w-3" />
                            </div>
                            <span>Processos Previdenciários</span>
                          </h3>
                        </div>
                        <div className="text-sm text-muted-foreground">68 processos</div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between items-center text-sm mb-1">
                            <span>Tempo Médio Planejado</span>
                            <span className="font-medium">12 meses</span>
                          </div>
                          <div className="h-2 rounded-full bg-background overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: "100%" }}></div>
                          </div>
                        </div>
                        
                        <div>
                          <div className="flex justify-between items-center text-sm mb-1">
                            <span>Tempo Médio Real</span>
                            <span className="font-medium">10.8 meses</span>
                          </div>
                          <div className="h-2 rounded-full bg-background overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: "90%" }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Clientes Content */}
            <TabsContent value="clientes" className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="md:col-span-2">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg font-sans">Distribuição de Clientes</CardTitle>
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
                          data={distribuicaoClientes}
                          dataKey="valor"
                          nameKey="tipo"
                          colors={["#0f9be2", "#ff9f43"]}
                          innerRadius={70}
                          outerRadius={100}
                          height={270}
                        />
                        <div className="relative -mt-44 flex items-center justify-center">
                          <div className="text-center">
                            <span className="text-3xl font-bold">246</span>
                            <p className="text-xs text-muted-foreground">Total de Clientes</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-8 mt-4">
                      <div className="text-center">
                        <div className="text-5xl font-bold text-accent">182</div>
                        <div className="text-sm text-muted-foreground mt-1">Pessoas Físicas (74%)</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-5xl font-bold text-amber-500">64</div>
                        <div className="text-sm text-muted-foreground mt-1">Pessoas Jurídicas (26%)</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Origem dos Clientes</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span>Indicação</span>
                          <span className="font-medium">92 (37%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full bg-accent rounded-full" style={{ width: "37%" }}></div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span>Site e Internet</span>
                          <span className="font-medium">68 (28%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: "28%" }}></div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span>Redes Sociais</span>
                          <span className="font-medium">54 (22%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full" style={{ width: "22%" }}></div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span>Parcerias</span>
                          <span className="font-medium">32 (13%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full bg-sky-500 rounded-full" style={{ width: "13%" }}></div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-6 pt-4 border-t">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="text-sm">
                            <div className="text-muted-foreground">Média Mensal</div>
                            <div className="font-medium">8.2 novos clientes</div>
                          </div>
                          <div className="text-sm">
                            <div className="text-muted-foreground">Taxa de Retenção</div>
                            <div className="font-medium">92%</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Produtividade Content */}
            <TabsContent value="produtividade" className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Produtividade</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="p-4 rounded-lg border">
                      <div className="text-center mb-4">
                        <div className="text-5xl font-bold text-accent">458</div>
                        <div className="text-sm text-muted-foreground mt-1">Atividades Concluídas</div>
                      </div>
                      
                      <div className="space-y-4 mt-6">
                        <div className="flex items-center justify-between">
                          <div className="text-sm">
                            <div className="font-medium">128</div>
                            <div className="text-muted-foreground">Petições</div>
                          </div>
                          <div className="text-sm">
                            <div className="font-medium">92</div>
                            <div className="text-muted-foreground">Audiências</div>
                          </div>
                          <div className="text-sm">
                            <div className="font-medium">238</div>
                            <div className="text-muted-foreground">Outros</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* CAC e Lucro Content */}
            <TabsContent value="custos" className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Custo de Aquisição de Clientes (CAC)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="p-4 rounded-lg border">
                      <div className="text-center mb-4">
                        <div className="text-5xl font-bold text-accent">R$ 1.280</div>
                        <div className="text-sm text-muted-foreground mt-1">CAC Médio</div>
                      </div>
                      
                      <div className="space-y-4 mt-6">
                        <div className="flex items-center justify-between">
                          <div className="text-sm">
                            <div className="font-medium">R$ 860</div>
                            <div className="text-muted-foreground">CAC (Pessoa Física)</div>
                          </div>
                          <div className="text-sm">
                            <div className="font-medium">R$ 2.450</div>
                            <div className="text-muted-foreground">CAC (Pessoa Jurídica)</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}