import { useState, useEffect } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Separator } from "@/components/ui/separator";
import { 
  ChartCard, 
  CustomAreaChart,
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
  TrendingUp,
  BarChart4,
  Calculator,
  Calendar,
  ChevronRight,
  ArrowUpDown,
  ChevronDown,
  FileSpreadsheet,
  Printer,
  FileBarChart,
  DollarSign,
  CircleDot,
  HistoryIcon,
  ReceiptIcon,
  Save
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

// Dados de exemplo para os gráficos
const receitasPorTipo = [
  { tipo: "Previdenciário", valor: 535000 },
  { tipo: "Trabalhista", valor: 280000 },
  { tipo: "Cível", valor: 175000 },
  { tipo: "Tributário", valor: 117000 }
];

const receitasMensais = [
  { mes: "Jan", valor: 68000, meta: 60000 },
  { mes: "Fev", valor: 72000, meta: 65000 },
  { mes: "Mar", valor: 80000, meta: 70000 },
  { mes: "Abr", valor: 85000, meta: 75000 },
  { mes: "Mai", valor: 92000, meta: 80000 },
  { mes: "Jun", valor: 100000, meta: 85000 },
  { mes: "Jul", valor: 98000, meta: 90000 },
  { mes: "Ago", valor: 95000, meta: 90000 },
  { mes: "Set", valor: 110000, meta: 95000 },
  { mes: "Out", valor: 115000, meta: 100000 },
  { mes: "Nov", valor: 120000, meta: 105000 },
  { mes: "Dez", valor: 125000, meta: 110000 }
];

const receitasVsDespesas = [
  { mes: "Jan", receitas: 68000, despesas: 38000 },
  { mes: "Fev", receitas: 72000, despesas: 42000 },
  { mes: "Mar", receitas: 80000, despesas: 45000 },
  { mes: "Abr", receitas: 85000, despesas: 43000 },
  { mes: "Mai", receitas: 92000, despesas: 48000 },
  { mes: "Jun", receitas: 100000, despesas: 52000 },
  { mes: "Jul", receitas: 98000, despesas: 58000 },
  { mes: "Ago", receitas: 95000, despesas: 61000 },
  { mes: "Set", receitas: 110000, despesas: 64000 },
  { mes: "Out", receitas: 115000, despesas: 62000 },
  { mes: "Nov", receitas: 120000, despesas: 68000 },
  { mes: "Dez", receitas: 125000, despesas: 72000 }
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

const tendenciasReceitas = [
  { mes: "Jan 2022", valor: 58000 },
  { mes: "Fev 2022", valor: 62000 },
  { mes: "Mar 2022", valor: 65000 },
  { mes: "Abr 2022", valor: 68000 },
  { mes: "Mai 2022", valor: 72000 },
  { mes: "Jun 2022", valor: 78000 },
  { mes: "Jul 2022", valor: 82000 },
  { mes: "Ago 2022", valor: 80000 },
  { mes: "Set 2022", valor: 85000 },
  { mes: "Out 2022", valor: 90000 },
  { mes: "Nov 2022", valor: 95000 },
  { mes: "Dez 2022", valor: 98000 },
  { mes: "Jan 2023", valor: 68000 },
  { mes: "Fev 2023", valor: 72000 },
  { mes: "Mar 2023", valor: 80000 },
  { mes: "Abr 2023", valor: 85000 },
  { mes: "Mai 2023", valor: 92000 },
  { mes: "Jun 2023", valor: 100000 },
  { mes: "Jul 2023", valor: 98000 },
  { mes: "Ago 2023", valor: 95000 },
  { mes: "Set 2023", valor: 110000 },
  { mes: "Out 2023", valor: 115000 },
  { mes: "Nov 2023", valor: 120000 },
  { mes: "Dez 2023", valor: 125000 }
];

const fluxoCaixaProjetado = [
  { mes: "Jan", entradas: 68000, saidas: 38000, saldo: 30000 },
  { mes: "Fev", entradas: 72000, saidas: 42000, saldo: 30000 },
  { mes: "Mar", entradas: 80000, saidas: 45000, saldo: 35000 },
  { mes: "Abr", entradas: 85000, saidas: 43000, saldo: 42000 },
  { mes: "Mai", entradas: 92000, saidas: 48000, saldo: 44000 },
  { mes: "Jun", entradas: 100000, saidas: 52000, saldo: 48000 },
  { mes: "Jul", entradas: 98000, saidas: 58000, saldo: 40000 },
  { mes: "Ago", entradas: 95000, saidas: 61000, saldo: 34000 },
  { mes: "Set", entradas: 110000, saidas: 64000, saldo: 46000 },
  { mes: "Out", entradas: 115000, saidas: 62000, saldo: 53000 },
  { mes: "Nov", entradas: 120000, saidas: 68000, saldo: 52000 },
  { mes: "Dez", entradas: 125000, saidas: 72000, saldo: 53000 }
];

const desempenhoAdvogados = [
  { nome: "Ana Silva", faturamento: 189000, processos: 32, mediaProcesso: 5906 },
  { nome: "Carlos Oliveira", faturamento: 245000, processos: 41, mediaProcesso: 5975 },
  { nome: "Mariana Santos", faturamento: 312000, processos: 38, mediaProcesso: 8210 },
  { nome: "Roberto Almeida", faturamento: 155000, processos: 28, mediaProcesso: 5535 },
  { nome: "Juliana Costa", faturamento: 206000, processos: 35, mediaProcesso: 5885 }
];

const margemLucroMensal = [
  { mes: "Jan", margem: 44.1 },
  { mes: "Fev", margem: 41.7 },
  { mes: "Mar", margem: 43.8 },
  { mes: "Abr", margem: 49.4 },
  { mes: "Mai", margem: 47.8 },
  { mes: "Jun", margem: 48.0 },
  { mes: "Jul", margem: 40.8 },
  { mes: "Ago", margem: 35.8 },
  { mes: "Set", margem: 41.8 },
  { mes: "Out", margem: 46.1 },
  { mes: "Nov", margem: 43.3 },
  { mes: "Dez", margem: 42.4 }
];

const kpisComparacao = [
  { kpi: "Receita Total", atual: 1107000, anterior: 985000, variacao: 12.4 },
  { kpi: "Despesas Totais", atual: 601000, anterior: 570000, variacao: 5.4 },
  { kpi: "Lucro Líquido", atual: 506000, anterior: 415000, variacao: 21.9 },
  { kpi: "Processos Abertos", atual: 152, anterior: 128, variacao: 18.8 },
  { kpi: "Ticket Médio", atual: 8940, anterior: 8560, variacao: 4.4 },
  { kpi: "Clientes Ativos", atual: 246, anterior: 215, variacao: 14.4 }
];

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

export default function RelatoriosFinanceirosPage() {
  const [activeTab, setActiveTab] = useState("visao_geral");
  const [periodoSelecionado, setPeriodoSelecionado] = useState("ano_atual");
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [filtroTipoProcesso, setFiltroTipoProcesso] = useState<string[]>([]);
  const [isClienteOpen, setIsClienteOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();

  // Simular carregamento de dashboard
  useEffect(() => {
    const timer = setTimeout(() => setProgress(66), 500);
    const timer2 = setTimeout(() => setProgress(100), 1000);
    return () => {
      clearTimeout(timer);
      clearTimeout(timer2);
    };
  }, []);

  const tiposProcesso = [
    { value: "previdenciario", label: "Previdenciário" },
    { value: "trabalhista", label: "Trabalhista" },
    { value: "civel", label: "Cível" },
    { value: "tributario", label: "Tributário" },
    { value: "empresarial", label: "Empresarial" }
  ];

  const handleExportarDados = () => {
    toast({
      title: "Exportação iniciada",
      description: "Os dados serão exportados para Excel em instantes.",
    });
  };

  const handleSalvarRelatorio = () => {
    toast({
      title: "Relatório salvo",
      description: "O relatório foi salvo com sucesso.",
    });
  };

  const handleImprimirRelatorio = () => {
    toast({
      title: "Preparando impressão",
      description: "O relatório será enviado para impressão.",
    });
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <FileBarChart className="h-7 w-7 text-accent" />
                Análise Financeira Avançada
              </h1>
              <p className="text-muted-foreground">Métricas detalhadas, tendências e previsões financeiras</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap md:flex-nowrap">
              <Select
                defaultValue={periodoSelecionado}
                onValueChange={setPeriodoSelecionado}
              >
                <SelectTrigger className="w-[150px]">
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
              
              {periodoSelecionado === "personalizado" && (
                <div className="flex gap-2">
                  <DatePicker 
                    selected={startDate} 
                    onSelect={setStartDate} 
                    placeholder="Data inicial"
                    className="w-[130px]"
                  />
                  <DatePicker 
                    selected={endDate} 
                    onSelect={setEndDate} 
                    placeholder="Data final" 
                    className="w-[130px]"
                  />
                </div>
              )}
              
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    <span>Filtros</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-4">
                  <div className="space-y-4">
                    <h4 className="font-medium">Filtrar por</h4>
                    
                    <div className="space-y-2">
                      <h5 className="text-sm font-medium">Tipo de Processo</h5>
                      <div className="space-y-2">
                        {tiposProcesso.map(tipo => (
                          <div key={tipo.value} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`tipo-${tipo.value}`}
                              checked={filtroTipoProcesso.includes(tipo.value)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setFiltroTipoProcesso([...filtroTipoProcesso, tipo.value]);
                                } else {
                                  setFiltroTipoProcesso(filtroTipoProcesso.filter(t => t !== tipo.value));
                                }
                              }}
                            />
                            <label htmlFor={`tipo-${tipo.value}`} className="text-sm">{tipo.label}</label>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <Popover open={isClienteOpen} onOpenChange={setIsClienteOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={isClienteOpen}
                          className="w-full justify-between"
                        >
                          Selecionar Cliente
                          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Buscar cliente..." className="h-9" />
                          <CommandEmpty>Nenhum cliente encontrado.</CommandEmpty>
                          <CommandGroup>
                            <CommandItem
                              onSelect={() => setIsClienteOpen(false)}
                              className="cursor-pointer"
                            >
                              <CircleDot className="mr-2 h-4 w-4" />
                              Maria Silva
                            </CommandItem>
                            <CommandItem
                              onSelect={() => setIsClienteOpen(false)}
                              className="cursor-pointer"
                            >
                              <CircleDot className="mr-2 h-4 w-4" />
                              João Pereira
                            </CommandItem>
                            <CommandItem
                              onSelect={() => setIsClienteOpen(false)}
                              className="cursor-pointer"
                            >
                              <CircleDot className="mr-2 h-4 w-4" />
                              Tech Inovações Ltda
                            </CommandItem>
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    
                    <div className="pt-2 flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setFiltroTipoProcesso([]);
                          setIsClienteOpen(false);
                        }}
                      >
                        Limpar
                      </Button>
                      <Button size="sm">Aplicar</Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              
              <ToggleGroup type="multiple" className="hidden md:flex">
                <ToggleGroupItem value="exportar" onClick={handleExportarDados}>
                  <FileSpreadsheet className="h-4 w-4" />
                </ToggleGroupItem>
                <ToggleGroupItem value="imprimir" onClick={handleImprimirRelatorio}>
                  <Printer className="h-4 w-4" />
                </ToggleGroupItem>
                <ToggleGroupItem value="salvar" onClick={handleSalvarRelatorio}>
                  <Save className="h-4 w-4" />
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
          
          {progress < 100 && (
            <Progress value={progress} className="mt-4 h-1" />
          )}
        </header>
        
        {/* Tabs e conteúdo */}
        <div className="mt-6">
          <Tabs defaultValue="visao_geral" onValueChange={setActiveTab}>
            <TabsList className="bg-background border overflow-auto w-full sm:w-auto">
              <TabsTrigger value="visao_geral">Visão Geral</TabsTrigger>
              <TabsTrigger value="tendencias">Tendências e Projeções</TabsTrigger>
              <TabsTrigger value="desempenho">Desempenho por Área</TabsTrigger>
              <TabsTrigger value="comparativos">Comparativos Avançados</TabsTrigger>
              <TabsTrigger value="lucratividade">Lucratividade</TabsTrigger>
            </TabsList>
            
            {/* Visão Geral Content */}
            <TabsContent value="visao_geral" className="mt-6 space-y-6">
              {/* KPI Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="lg:col-span-3 bg-secondary">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Resumo Financeiro (2023)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Receita Total</p>
                        <p className="text-3xl font-bold">R$ 1.107.000</p>
                        <div className="flex items-center mt-2 text-sm text-emerald-500">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          <span>+12.4% vs. ano anterior</span>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Lucro Líquido</p>
                        <p className="text-3xl font-bold text-emerald-500">R$ 506.000</p>
                        <div className="flex items-center mt-2 text-sm text-emerald-500">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          <span>+21.9% vs. ano anterior</span>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Margem de Lucro</p>
                        <p className="text-3xl font-bold">45.7%</p>
                        <div className="flex items-center mt-2 text-sm text-emerald-500">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          <span>+3.7% vs. ano anterior</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Main Charts */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ChartCard 
                  title="Receitas x Metas Mensais" 
                  description="Comparativo entre valores realizados e planejados"
                  className="md:col-span-2"
                >
                  <div className="flex gap-4 mb-4 flex-wrap">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-accent mr-2"></div>
                      <span className="text-sm">Receitas</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-amber-500 mr-2"></div>
                      <span className="text-sm">Metas</span>
                    </div>
                  </div>
                  
                  <CustomLineChart 
                    data={receitasMensais} 
                    xAxisDataKey="mes"
                    lines={[
                      { dataKey: "valor", stroke: "#0f9be2", strokeWidth: 2, activeDot: true, type: "monotone" },
                      { dataKey: "meta", stroke: "#f59e0b", strokeWidth: 2, activeDot: true, type: "monotone" }
                    ]}
                    height={300}
                  />
                </ChartCard>
                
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
                <ChartCard title="Receitas vs Despesas">
                  <div className="flex gap-4 mb-4 flex-wrap">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-accent mr-2"></div>
                      <span className="text-sm">Receitas</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                      <span className="text-sm">Despesas</span>
                    </div>
                  </div>
                  
                  <CustomAreaChart 
                    data={receitasVsDespesas} 
                    xAxisDataKey="mes"
                    areas={[
                      { dataKey: "receitas", fill: "rgba(15, 155, 226, 0.1)", stroke: "#0f9be2" },
                      { dataKey: "despesas", fill: "rgba(234, 84, 85, 0.1)", stroke: "#ea5455" }
                    ]}
                  />
                </ChartCard>
                
                <ChartCard title="Margem de Lucro Mensal">
                  <CustomBarChart 
                    data={margemLucroMensal} 
                    xAxisDataKey="mes"
                    bars={[
                      { dataKey: "margem", fill: "#28c76f" }
                    ]}
                  />
                </ChartCard>
              </div>
              
              {/* Top Rankings */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="md:col-span-2">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg font-sans">Desempenho dos Advogados</CardTitle>
                      <Select defaultValue="faturamento">
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Ordenar por" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="faturamento">Maior Faturamento</SelectItem>
                          <SelectItem value="processos">Mais Processos</SelectItem>
                          <SelectItem value="media">Maior Ticket Médio</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {desempenhoAdvogados.map((advogado, index) => (
                        <div key={index} className="flex items-center justify-between border-b pb-3 last:border-0">
                          <div className="flex items-center">
                            <Avatar className="h-10 w-10 mr-4">
                              <AvatarFallback className="bg-accent/20 text-accent">
                                {advogado.nome.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{advogado.nome}</p>
                              <p className="text-sm text-muted-foreground">{advogado.processos} processos</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{formatCurrency(advogado.faturamento)}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatCurrency(advogado.mediaProcesso)}/processo
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Parceiros Mais Lucrativos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {rankingParceiros.map((parceiro, index) => (
                        <div key={index} className="flex items-center justify-between border-b pb-3 last:border-0">
                          <div className="flex items-center">
                            <div className="mr-3 bg-accent/10 text-accent rounded-full w-6 h-6 flex items-center justify-center text-xs font-medium">
                              {index + 1}
                            </div>
                            <p className="font-medium">{parceiro.parceiro}</p>
                          </div>
                          <p className="font-medium">{formatCurrency(parceiro.valor)}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Tendências e Projeções */}
            <TabsContent value="tendencias" className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Projeção Anual"
                  value="R$ 1.420.000"
                  icon={<Calculator className="h-4 w-4" />}
                  trend={{ value: 28.3, direction: "up" }}
                  variant="success"
                  description="Projeção de receita para 2023"
                />
                
                <StatCard
                  title="Crescimento Médio"
                  value="15.7% a.a."
                  icon={<TrendingUp className="h-4 w-4" />}
                  trend={{ value: 2.3, direction: "up" }}
                  variant="success"
                  description="Taxa média de crescimento"
                />
                
                <StatCard
                  title="Processos Projetados"
                  value="183"
                  icon={<Briefcase className="h-4 w-4" />}
                  trend={{ value: 20.4, direction: "up" }}
                  variant="default"
                  description="Até o final do ano"
                />
                
                <StatCard
                  title="Confiabilidade do Modelo"
                  value="94.2%"
                  icon={<Calculator className="h-4 w-4" />}
                  trend={{ value: 1.8, direction: "up" }}
                  variant="success"
                  description="Precisão das previsões"
                />
              </div>
              
              <ChartCard 
                title="Análise de Tendências (2022-2023)" 
                description="Evolução de receitas nos últimos 24 meses com linha de tendência"
              >
                <CustomLineChart 
                  data={tendenciasReceitas} 
                  xAxisDataKey="mes"
                  lines={[
                    { dataKey: "valor", stroke: "#0f9be2", strokeWidth: 2, activeDot: true, type: "monotone" }
                  ]}
                  height={350}
                />
              </ChartCard>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ChartCard title="Fluxo de Caixa Projetado">
                  <div className="flex gap-4 mb-4 flex-wrap">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-accent mr-2"></div>
                      <span className="text-sm">Entradas</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                      <span className="text-sm">Saídas</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></div>
                      <span className="text-sm">Saldo</span>
                    </div>
                  </div>
                  
                  <CustomAreaChart 
                    data={fluxoCaixaProjetado} 
                    xAxisDataKey="mes"
                    areas={[
                      { dataKey: "entradas", fill: "rgba(15, 155, 226, 0.1)", stroke: "#0f9be2" },
                      { dataKey: "saidas", fill: "rgba(234, 84, 85, 0.1)", stroke: "#ea5455" },
                      { dataKey: "saldo", fill: "rgba(40, 199, 111, 0.1)", stroke: "#28c76f" }
                    ]}
                  />
                </ChartCard>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Análise Preditiva</CardTitle>
                    <CardDescription>Projeção próximos 12 meses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-sm font-medium">Receita Projetada</p>
                          <p className="text-sm font-medium">R$ 1.420.000</p>
                        </div>
                        <div className="w-full h-2 bg-secondary rounded-full relative">
                          <div className="absolute h-2 bg-accent rounded-full" style={{ width: "80%" }}></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <p className="text-xs text-muted-foreground">Atual: R$ 1.107.000</p>
                          <p className="text-xs text-muted-foreground">+28.3%</p>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-sm font-medium">Lucro Projetado</p>
                          <p className="text-sm font-medium">R$ 667.400</p>
                        </div>
                        <div className="w-full h-2 bg-secondary rounded-full relative">
                          <div className="absolute h-2 bg-emerald-500 rounded-full" style={{ width: "75%" }}></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <p className="text-xs text-muted-foreground">Atual: R$ 506.000</p>
                          <p className="text-xs text-muted-foreground">+31.9%</p>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-sm font-medium">Novos Clientes</p>
                          <p className="text-sm font-medium">86</p>
                        </div>
                        <div className="w-full h-2 bg-secondary rounded-full relative">
                          <div className="absolute h-2 bg-amber-500 rounded-full" style={{ width: "65%" }}></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <p className="text-xs text-muted-foreground">Atual: 64</p>
                          <p className="text-xs text-muted-foreground">+34.4%</p>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-sm font-medium">Novos Processos</p>
                          <p className="text-sm font-medium">183</p>
                        </div>
                        <div className="w-full h-2 bg-secondary rounded-full relative">
                          <div className="absolute h-2 bg-accent rounded-full" style={{ width: "70%" }}></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <p className="text-xs text-muted-foreground">Atual: 152</p>
                          <p className="text-xs text-muted-foreground">+20.4%</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-sans">Previsões Estratégicas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                          <TrendingUp className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Período Ótimo de Crescimento</p>
                          <p className="text-sm text-muted-foreground">Abr - Out 2023</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        A análise de sazonalidade indica que este é o melhor período para investir em campanhas de marketing e captação de novos clientes.
                      </p>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Áreas de Maior Potencial</p>
                          <p className="text-sm text-muted-foreground">Previdenciário e Tributário</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Os setores previdenciário e tributário mostram tendência de alta nos próximos 12 meses, com crescimento projetado acima de 30%.
                      </p>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500">
                          <Calculator className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Alerta de Risco</p>
                          <p className="text-sm text-muted-foreground">Área Trabalhista</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        A análise indica possível redução de 15% na demanda por processos trabalhistas no próximo semestre devido a mudanças regulatórias.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Desempenho por Área */}
            <TabsContent value="desempenho" className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="lg:col-span-4">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Desempenho por Área Jurídica</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <AreaDesempenhoCard 
                        area="Previdenciário" 
                        valor={535000} 
                        processos={48} 
                        ticketMedio={11145} 
                        crescimento={18.5}
                        cor="#0f9be2"
                      />
                      
                      <AreaDesempenhoCard 
                        area="Trabalhista" 
                        valor={280000} 
                        processos={41} 
                        ticketMedio={6829} 
                        crescimento={7.2}
                        cor="#28c76f"
                      />
                      
                      <AreaDesempenhoCard 
                        area="Cível" 
                        valor={175000} 
                        processos={36} 
                        ticketMedio={4861} 
                        crescimento={9.8}
                        cor="#ff9f43"
                      />
                      
                      <AreaDesempenhoCard 
                        area="Tributário" 
                        valor={117000} 
                        processos={27} 
                        ticketMedio={4333} 
                        crescimento={14.4}
                        cor="#ea5455"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ChartCard 
                  title="Análise de Rentabilidade por Área" 
                  className="md:col-span-2"
                >
                  <div className="flex gap-4 mb-4 flex-wrap">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-accent mr-2"></div>
                      <span className="text-sm">Receita Total</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></div>
                      <span className="text-sm">Margem de Lucro</span>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <AreaRentabilidadeBar 
                      area="Previdenciário" 
                      receita={535000} 
                      margem={51} 
                      cor="#0f9be2"
                    />
                    
                    <AreaRentabilidadeBar 
                      area="Trabalhista" 
                      receita={280000} 
                      margem={42} 
                      cor="#28c76f"
                    />
                    
                    <AreaRentabilidadeBar 
                      area="Cível" 
                      receita={175000} 
                      margem={38} 
                      cor="#ff9f43"
                    />
                    
                    <AreaRentabilidadeBar 
                      area="Tributário" 
                      receita={117000} 
                      margem={46} 
                      cor="#ea5455"
                    />
                  </div>
                </ChartCard>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Eficiência Operacional</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-sm font-medium">Tempo Médio por Processo</p>
                          <p className="text-sm font-medium">98 dias</p>
                        </div>
                        <div className="w-full h-2 bg-secondary rounded-full relative">
                          <div className="absolute h-2 bg-emerald-500 rounded-full" style={{ width: "70%" }}></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <p className="text-xs text-muted-foreground">Meta: 120 dias</p>
                          <p className="text-xs text-emerald-500">-18.3%</p>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-sm font-medium">Taxa de Sucesso</p>
                          <p className="text-sm font-medium">82%</p>
                        </div>
                        <div className="w-full h-2 bg-secondary rounded-full relative">
                          <div className="absolute h-2 bg-accent rounded-full" style={{ width: "82%" }}></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <p className="text-xs text-muted-foreground">Meta: 75%</p>
                          <p className="text-xs text-emerald-500">+9.3%</p>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-sm font-medium">Horas Faturáveis</p>
                          <p className="text-sm font-medium">68%</p>
                        </div>
                        <div className="w-full h-2 bg-secondary rounded-full relative">
                          <div className="absolute h-2 bg-amber-500 rounded-full" style={{ width: "68%" }}></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <p className="text-xs text-muted-foreground">Meta: 70%</p>
                          <p className="text-xs text-red-500">-2.9%</p>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-sm font-medium">Custo por Processo</p>
                          <p className="text-sm font-medium">R$ 3.950</p>
                        </div>
                        <div className="w-full h-2 bg-secondary rounded-full relative">
                          <div className="absolute h-2 bg-emerald-500 rounded-full" style={{ width: "75%" }}></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <p className="text-xs text-muted-foreground">Meta: R$ 4.200</p>
                          <p className="text-xs text-emerald-500">-6.0%</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-sans">Análise Detalhada por Advogado</CardTitle>
                </CardHeader>
                <CardContent className="px-0">
                  <div className="border-b">
                    <div className="grid grid-cols-9 font-medium py-3 px-6 text-sm">
                      <div className="col-span-2">Advogado</div>
                      <div className="col-span-1 text-right">Processos</div>
                      <div className="col-span-2 text-right">Faturamento</div>
                      <div className="col-span-1 text-right">Horas</div>
                      <div className="col-span-1 text-right">Tx. Sucesso</div>
                      <div className="col-span-1 text-right">Tx. Faturamento</div>
                      <div className="col-span-1 text-right">Eficiência</div>
                    </div>
                  </div>
                  
                  <div className="divide-y">
                    <AdvogadoDesempenhoRow 
                      nome="Mariana Santos" 
                      processos={38} 
                      faturamento={312000} 
                      horas={1240} 
                      txSucesso={86} 
                      txFaturamento={74} 
                      eficiencia={92}
                    />
                    
                    <AdvogadoDesempenhoRow 
                      nome="Carlos Oliveira" 
                      processos={41} 
                      faturamento={245000} 
                      horas={1320} 
                      txSucesso={78} 
                      txFaturamento={68} 
                      eficiencia={84}
                    />
                    
                    <AdvogadoDesempenhoRow 
                      nome="Juliana Costa" 
                      processos={35} 
                      faturamento={206000} 
                      horas={1180} 
                      txSucesso={82} 
                      txFaturamento={72} 
                      eficiencia={88}
                    />
                    
                    <AdvogadoDesempenhoRow 
                      nome="Ana Silva" 
                      processos={32} 
                      faturamento={189000} 
                      horas={1050} 
                      txSucesso={84} 
                      txFaturamento={71} 
                      eficiencia={86}
                    />
                    
                    <AdvogadoDesempenhoRow 
                      nome="Roberto Almeida" 
                      processos={28} 
                      faturamento={155000} 
                      horas={980} 
                      txSucesso={76} 
                      txFaturamento={66} 
                      eficiencia={82}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Comparativos Avançados */}
            <TabsContent value="comparativos" className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {kpisComparacao.map((kpi, index) => (
                  <Card key={index} className={kpi.variacao > 0 ? "border-emerald-500/30" : "border-red-500/30"}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg font-sans">{kpi.kpi}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-3xl font-bold">
                            {typeof kpi.atual === 'number' && kpi.atual >= 1000 
                              ? formatCurrency(kpi.atual) 
                              : kpi.atual}
                          </p>
                          <p className="text-sm text-muted-foreground">Atual (2023)</p>
                        </div>
                        <div>
                          <ArrowUpDown className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-medium text-muted-foreground">
                            {typeof kpi.anterior === 'number' && kpi.anterior >= 1000 
                              ? formatCurrency(kpi.anterior) 
                              : kpi.anterior}
                          </p>
                          <p className="text-sm text-muted-foreground">Anterior (2022)</p>
                        </div>
                      </div>
                      
                      <div className="mt-6">
                        <div className={`py-2 px-3 rounded-md flex items-center justify-between ${
                          kpi.variacao > 0 ? "bg-emerald-500/10" : "bg-red-500/10"
                        }`}>
                          <span className="text-sm font-medium">Variação</span>
                          <span className={`text-sm font-medium ${
                            kpi.variacao > 0 ? "text-emerald-500" : "text-red-500"
                          }`}>
                            {kpi.variacao > 0 ? "+" : ""}{kpi.variacao}%
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              <ChartCard 
                title="Análise Comparativa 2022 vs 2023" 
                description="Evolução mensal de receitas comparando anos consecutivos"
              >
                <div className="flex gap-4 mb-4 flex-wrap">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-accent mr-2"></div>
                    <span className="text-sm">2023</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-secondary-foreground mr-2"></div>
                    <span className="text-sm">2022</span>
                  </div>
                </div>
                
                <CustomBarChart 
                  data={[
                    { mes: "Jan", "2022": 58000, "2023": 68000 },
                    { mes: "Fev", "2022": 62000, "2023": 72000 },
                    { mes: "Mar", "2022": 65000, "2023": 80000 },
                    { mes: "Abr", "2022": 68000, "2023": 85000 },
                    { mes: "Mai", "2022": 72000, "2023": 92000 },
                    { mes: "Jun", "2022": 78000, "2023": 100000 },
                    { mes: "Jul", "2022": 82000, "2023": 98000 },
                    { mes: "Ago", "2022": 80000, "2023": 95000 },
                    { mes: "Set", "2022": 85000, "2023": 110000 },
                    { mes: "Out", "2022": 90000, "2023": 115000 },
                    { mes: "Nov", "2022": 95000, "2023": 120000 },
                    { mes: "Dez", "2022": 98000, "2023": 125000 }
                  ]} 
                  xAxisDataKey="mes"
                  bars={[
                    { dataKey: "2022", fill: "#858585" },
                    { dataKey: "2023", fill: "#0f9be2" }
                  ]}
                  height={350}
                />
              </ChartCard>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="md:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Análise de Crescimento por Tipo de Processo</CardTitle>
                  </CardHeader>
                  <CardContent className="px-0">
                    <div className="border-b">
                      <div className="grid grid-cols-8 font-medium py-3 px-6 text-sm">
                        <div className="col-span-2">Tipo de Processo</div>
                        <div className="col-span-2 text-right">2022</div>
                        <div className="col-span-2 text-right">2023</div>
                        <div className="col-span-2 text-right">Variação</div>
                      </div>
                    </div>
                    
                    <div className="divide-y">
                      <AnaliseComparativaRow 
                        nome="Previdenciário" 
                        anterior={451000} 
                        atual={535000} 
                      />
                      
                      <AnaliseComparativaRow 
                        nome="Trabalhista" 
                        anterior={261000} 
                        atual={280000} 
                      />
                      
                      <AnaliseComparativaRow 
                        nome="Cível" 
                        anterior={159000} 
                        atual={175000}
                      />
                      
                      <AnaliseComparativaRow 
                        nome="Tributário" 
                        anterior={99000} 
                        atual={117000} 
                      />
                      
                      <AnaliseComparativaRow 
                        nome="Empresarial" 
                        anterior={15000} 
                        atual={0} 
                      />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Principais Mudanças</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <IndicadorMudanca 
                        nome="Maior Crescimento" 
                        valor="Previdenciário" 
                        percentual={18.6} 
                        direcao="up"
                        destaque
                      />
                      
                      <IndicadorMudanca 
                        nome="Menor Crescimento" 
                        valor="Trabalhista" 
                        percentual={7.3} 
                        direcao="up"
                      />
                      
                      <IndicadorMudanca 
                        nome="Área Descontinuada" 
                        valor="Empresarial" 
                        percentual={100} 
                        direcao="down"
                        negativo
                      />
                      
                      <IndicadorMudanca 
                        nome="Maior Margem" 
                        valor="Previdenciário" 
                        percentual={51} 
                        indicador="%"
                        destaque
                      />
                      
                      <IndicadorMudanca 
                        nome="Menor Margem" 
                        valor="Cível" 
                        percentual={38} 
                        indicador="%"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Lucratividade */}
            <TabsContent value="lucratividade" className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Margem de Lucro"
                  value="45.7%"
                  icon={<Calculator className="h-4 w-4" />}
                  trend={{ value: 3.7, direction: "up" }}
                  variant="success"
                  description="vs. 42.0% ano anterior"
                />
                
                <StatCard
                  title="ROI"
                  value="187%"
                  icon={<TrendingUp className="h-4 w-4" />}
                  trend={{ value: 15.3, direction: "up" }}
                  variant="success"
                  description="Retorno sobre investimento"
                />
                
                <StatCard
                  title="Lucratividade por Cliente"
                  value="R$ 2.057"
                  icon={<Users className="h-4 w-4" />}
                  trend={{ value: 6.6, direction: "up" }}
                  variant="success"
                  description="Lucro médio por cliente"
                />
                
                <StatCard
                  title="Break-even Point"
                  value="R$ 50.083"
                  icon={<DollarSign className="h-4 w-4" />}
                  trend={{ value: 2.3, direction: "down" }}
                  variant="success"
                  description="Ponto de equilíbrio mensal"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ChartCard title="Margem de Lucro por Mês">
                  <CustomLineChart 
                    data={margemLucroMensal} 
                    xAxisDataKey="mes"
                    lines={[
                      { dataKey: "margem", stroke: "#28c76f", strokeWidth: 2, activeDot: true, type: "monotone" }
                    ]}
                    height={300}
                  />
                </ChartCard>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-sans">Distribuição de Custos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-center mt-4 mb-6">
                      <div className="w-48 h-48">
                        <CustomPieChart 
                          data={[
                            { tipo: "Pessoal", valor: 375000 },
                            { tipo: "Estrutura", valor: 98000 },
                            { tipo: "Marketing", valor: 42000 },
                            { tipo: "Operacional", valor: 86000 }
                          ]}
                          dataKey="valor"
                          nameKey="tipo"
                          colors={["#ea5455", "#ff9f43", "#28c76f", "#0f9be2"]}
                          innerRadius={60}
                          outerRadius={90}
                          height={200}
                        />
                        <div className="relative -mt-32 flex items-center justify-center">
                          <div className="text-center">
                            <span className="text-2xl font-bold">R$ 601k</span>
                            <p className="text-xs text-muted-foreground">Total</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3 mt-8">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full bg-red-500 mr-3"></div>
                          <span>Pessoal</span>
                        </div>
                        <div className="flex items-center">
                          <span className="font-medium">R$ 375.000</span>
                          <span className="text-muted-foreground text-sm ml-2">62%</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full bg-amber-500 mr-3"></div>
                          <span>Estrutura</span>
                        </div>
                        <div className="flex items-center">
                          <span className="font-medium">R$ 98.000</span>
                          <span className="text-muted-foreground text-sm ml-2">16%</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full bg-accent mr-3"></div>
                          <span>Operacional</span>
                        </div>
                        <div className="flex items-center">
                          <span className="font-medium">R$ 86.000</span>
                          <span className="text-muted-foreground text-sm ml-2">14%</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full bg-emerald-500 mr-3"></div>
                          <span>Marketing</span>
                        </div>
                        <div className="flex items-center">
                          <span className="font-medium">R$ 42.000</span>
                          <span className="text-muted-foreground text-sm ml-2">7%</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-sans">Análise de Lucratividade por Categoria</CardTitle>
                </CardHeader>
                <CardContent className="px-0">
                  <div className="border-b">
                    <div className="grid grid-cols-9 font-medium py-3 px-6 text-sm">
                      <div className="col-span-2">Categoria</div>
                      <div className="col-span-1 text-right">Receita</div>
                      <div className="col-span-1 text-right">Custos</div>
                      <div className="col-span-1 text-right">Lucro</div>
                      <div className="col-span-1 text-right">Margem</div>
                      <div className="col-span-3 text-right">ROI</div>
                    </div>
                  </div>
                  
                  <div className="divide-y">
                    <LucratividadeCategoriaRow 
                      categoria="Previdenciário" 
                      receita={535000} 
                      custos={262000}
                    />
                    
                    <LucratividadeCategoriaRow 
                      categoria="Trabalhista" 
                      receita={280000} 
                      custos={162000}
                    />
                    
                    <LucratividadeCategoriaRow 
                      categoria="Cível" 
                      receita={175000} 
                      custos={108000}
                    />
                    
                    <LucratividadeCategoriaRow 
                      categoria="Tributário" 
                      receita={117000} 
                      custos={63000}
                    />
                    
                    <LucratividadeCategoriaRow 
                      categoria="Outros" 
                      receita={0} 
                      custos={6000}
                      negativo
                    />
                    
                    <div className="grid grid-cols-9 py-3 px-6 font-medium bg-secondary">
                      <div className="col-span-2">Total</div>
                      <div className="col-span-1 text-right">R$ 1.107.000</div>
                      <div className="col-span-1 text-right">R$ 601.000</div>
                      <div className="col-span-1 text-right">R$ 506.000</div>
                      <div className="col-span-1 text-right">45.7%</div>
                      <div className="col-span-3 text-right">
                        <div className="inline-block bg-emerald-500/20 text-emerald-500 px-2 py-0.5 rounded-md">
                          187%
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-sans">Recomendações para Aumento de Lucratividade</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                          <CreditCard className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Ajustes de Precificação</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Aumentar em 8% os valores praticados na área Cível pode elevar a margem de lucro de 38% para 42% sem impactar significativamente a demanda.
                      </p>
                      <div className="flex justify-end">
                        <Badge variant="secondary">Potencial: +R$ 14.000</Badge>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                          <Users className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Realocação de Recursos</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Transferir 20% dos recursos atuais da área Trabalhista para a Previdenciária poderá gerar um ganho significativo devido à maior margem do segundo.
                      </p>
                      <div className="flex justify-end">
                        <Badge variant="secondary">Potencial: +R$ 22.000</Badge>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500">
                          <ReceiptIcon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Otimização de Custos</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Redução de 10% nos custos operacionais com implementação de automações e digitalização de processos internos.
                      </p>
                      <div className="flex justify-end">
                        <Badge variant="secondary">Potencial: +R$ 8.600</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}

// Componentes auxiliares para os relatórios
const AreaDesempenhoCard = ({ area, valor, processos, ticketMedio, crescimento, cor }) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${cor}20`, color: cor }}>
            <Briefcase className="h-4 w-4" />
          </div>
          <span className="text-lg font-medium ml-2">{area}</span>
        </div>
        <Badge variant="secondary">{processos} processos</Badge>
      </div>
      
      <div className="space-y-1">
        <p className="text-3xl font-bold">{formatCurrency(valor)}</p>
        <div className="flex items-center text-sm">
          <TrendingUp className="h-4 w-4 mr-1 text-emerald-500" />
          <span className="text-emerald-500">+{crescimento}% vs. ano anterior</span>
        </div>
      </div>
      
      <div className="pt-2 grid grid-cols-2 gap-2">
        <div className="p-2 rounded-md bg-secondary">
          <p className="text-xs text-muted-foreground">Ticket Médio</p>
          <p className="font-medium">{formatCurrency(ticketMedio)}</p>
        </div>
        <div className="p-2 rounded-md bg-secondary">
          <p className="text-xs text-muted-foreground">Valor/Processo</p>
          <p className="font-medium">{formatCurrency(valor / processos)}</p>
        </div>
      </div>
    </div>
  );
};

const AreaRentabilidadeBar = ({ area, receita, margem, cor }) => {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: cor }}></div>
          <span className="font-medium">{area}</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>{formatCurrency(receita)}</span>
          <span className="bg-secondary px-2 py-1 rounded-md text-sm">{margem}%</span>
        </div>
      </div>
      
      <div className="w-full h-4 bg-secondary rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${receita / 5350}%`, backgroundColor: cor }}></div>
      </div>
      
      <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${margem}%` }}></div>
      </div>
    </div>
  );
};

const AdvogadoDesempenhoRow = ({ nome, processos, faturamento, horas, txSucesso, txFaturamento, eficiencia }) => {
  return (
    <div className="grid grid-cols-9 py-3 px-6 text-sm hover:bg-secondary/50">
      <div className="col-span-2 flex items-center">
        <Avatar className="h-6 w-6 mr-2">
          <AvatarFallback className="text-xs bg-accent/20 text-accent">
            {nome.split(' ').map(n => n[0]).join('')}
          </AvatarFallback>
        </Avatar>
        <span>{nome}</span>
      </div>
      <div className="col-span-1 text-right">{processos}</div>
      <div className="col-span-2 text-right">{formatCurrency(faturamento)}</div>
      <div className="col-span-1 text-right">{horas}</div>
      <div className="col-span-1 text-right">{txSucesso}%</div>
      <div className="col-span-1 text-right">{txFaturamento}%</div>
      <div className="col-span-1 text-right">
        <Badge variant={eficiencia >= 90 ? "success" : eficiencia >= 80 ? "secondary" : "outline"}>
          {eficiencia}%
        </Badge>
      </div>
    </div>
  );
};

const AnaliseComparativaRow = ({ nome, anterior, atual }) => {
  const variacao = anterior === 0 ? 100 : ((atual - anterior) / anterior) * 100;
  const variacaoFormatada = variacao.toFixed(1);
  
  return (
    <div className="grid grid-cols-8 py-3 px-6 text-sm hover:bg-secondary/50">
      <div className="col-span-2">{nome}</div>
      <div className="col-span-2 text-right">{formatCurrency(anterior)}</div>
      <div className="col-span-2 text-right">{formatCurrency(atual)}</div>
      <div className="col-span-2 text-right">
        <Badge variant={variacao > 0 ? "success" : variacao < 0 ? "destructive" : "outline"}>
          {variacao > 0 && "+"}{variacaoFormatada}%
        </Badge>
      </div>
    </div>
  );
};

const IndicadorMudanca = ({ nome, valor, percentual, direcao, indicador, destaque, negativo }) => {
  return (
    <div className={`p-3 rounded-lg ${destaque ? 'bg-accent/10' : negativo ? 'bg-red-500/10' : 'bg-secondary'}`}>
      <p className="text-xs text-muted-foreground">{nome}</p>
      <div className="flex items-center justify-between mt-1">
        <p className="font-medium">{valor}</p>
        <div className={`flex items-center ${
          negativo ? 'text-red-500' : destaque ? 'text-accent' : 'text-muted-foreground'
        }`}>
          {direcao === 'up' && <TrendingUp className="h-4 w-4 mr-1" />}
          {direcao === 'down' && <TrendingDown className="h-4 w-4 mr-1" />}
          <span>{percentual}{indicador || '%'}</span>
        </div>
      </div>
    </div>
  );
};

const LucratividadeCategoriaRow = ({ categoria, receita, custos, negativo }) => {
  const lucro = receita - custos;
  const margem = receita === 0 ? 0 : (lucro / receita) * 100;
  const roi = custos === 0 ? 0 : (lucro / custos) * 100;
  
  return (
    <div className="grid grid-cols-9 py-3 px-6 text-sm hover:bg-secondary/50">
      <div className="col-span-2">{categoria}</div>
      <div className="col-span-1 text-right">{formatCurrency(receita)}</div>
      <div className="col-span-1 text-right">{formatCurrency(custos)}</div>
      <div className={`col-span-1 text-right ${lucro < 0 ? 'text-red-500' : ''}`}>
        {formatCurrency(lucro)}
      </div>
      <div className="col-span-1 text-right">{margem.toFixed(1)}%</div>
      <div className="col-span-3 text-right">
        {negativo ? (
          <div className="inline-block bg-red-500/20 text-red-500 px-2 py-0.5 rounded-md">
            N/A
          </div>
        ) : (
          <div className="inline-block bg-emerald-500/20 text-emerald-500 px-2 py-0.5 rounded-md">
            {roi.toFixed(1)}%
          </div>
        )}
      </div>
    </div>
  );
};