import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { Badge } from "@/components/ui/badge";
import { 
  CalendarIcon, Clock, FileBarChart, FileText, 
  ArrowDownIcon, ArrowUpIcon, FileDown, ClipboardCheck, 
  MoreHorizontal, ChevronDown, BellRing, DownloadIcon, 
  CalendarRange, DollarSign, Users, TrendingUp, 
  TrendingDown, AlertCircle, CheckIcon, AlertTriangle, 
  Eye, PieChartIcon, BarChart3Icon, Activity, ArrowUpRightIcon,
  Sparkles
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { format, parseISO, addDays, isBefore } from 'date-fns';
import { pt } from 'date-fns/locale';
import { ptBR } from 'date-fns/locale/pt-BR';
import * as XLSX from 'xlsx';
import { useToast } from "@/hooks/use-toast";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from '@/lib/utils';
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from '@/components/ui/separator';
import { useLocation } from 'wouter';

// Tipos de dados
interface KPIsData {
  valor_total: number;
  total_recebido: number;
  total_pendente: number;
  total_atrasado: number;
}

interface EspecialidadeData {
  nome: string;
  valor: number;
  porcentagem: number;
  cor: string;
}

interface ProjecaoMensalData {
  mes: string;
  previsto: number;
  realizado: number;
}

interface MetricaComparativaData {
  especie: string;
  media_nacional: number;
  escritorio: number;
}

interface EficienciaEspecialidadeData {
  nome: string;
  horas_gastas: number;
  valor_ganho: number;
  eficiencia: number;
}

interface AnaliseCustoBeneficioData {
  especie: string;
  custo: number;
  beneficio: number;
  indice: number;
}

interface PagamentoData {
  id: number;
  processo_id: number;
  numero_processo?: string;
  cliente_nome?: string;
  numero_parcela: number;
  valor_parcela: number;
  data_vencimento: string;
  data_pagamento: string | null;
  situacao: 'Pendente' | 'Pago' | 'Atrasado';
}

interface ClienteData {
  id: number;
  nome_completo?: string;
  razao_social?: string;
  cpf?: string;
  cnpj?: string;
  telefone: string;
  email: string;
}

interface CompromissoData {
  id: number;
  titulo: string;
  data: string;
  tipo: string;
  descricao: string;
  local?: string;
  cliente_id?: number;
  processo_id?: number;
  cliente_nome?: string;
}

interface DashboardEstatisticasData {
  clientes: {
    total: number;
    pf: number;
    pj: number;
  };
  processos: {
    total: number;
    previdenciario: number;
    familia: number;
    administrativo: number;
    trabalhista: number;
  };
}

// Componente principal
export function NewFinancialDashboard() {
  // Função auxiliar para calcular percentuais de forma segura
  const calcPercentage = (part: number | undefined, total: number | undefined, decimals = 1): string => {
    if (!part || !total || total === 0) return `0${decimals ? "." + "0".repeat(decimals) : ""}% do total`;
    return `${((part / total) * 100).toFixed(decimals)}% do total`;
  };
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const { toast } = useToast();
  const [, navigate] = useLocation();

  // Buscar dados financeiros da API
  const { data: kpisData, isLoading: isLoadingKPIs } = useQuery<KPIsData>({
    queryKey: ['/api/financeiro/kpis'],
  });

  const { data: distribuicaoEspecies, isLoading: isLoadingDistribuicao } = useQuery<EspecialidadeData[]>({
    queryKey: ['/api/financeiro/distribuicao-especies'],
  });

  const { data: projecaoAnual, isLoading: isLoadingProjecao } = useQuery<ProjecaoMensalData[]>({
    queryKey: ['/api/financeiro/projecao-anual'],
  });

  const { data: metricasComparativas, isLoading: isLoadingMetricas } = useQuery<MetricaComparativaData[]>({
    queryKey: ['/api/financeiro/metricas-comparativas'],
  });

  const { data: eficienciaEspecialidade, isLoading: isLoadingEficiencia } = useQuery<EficienciaEspecialidadeData[]>({
    queryKey: ['/api/financeiro/eficiencia-especialidade'],
  });

  const { data: analiseCustoBeneficio, isLoading: isLoadingAnalise } = useQuery<AnaliseCustoBeneficioData[]>({
    queryKey: ['/api/financeiro/analise-custo-beneficio'],
  });

  const { data: pagamentosProximos, isLoading: isLoadingPagamentosProximos } = useQuery<PagamentoData[]>({
    queryKey: ['/api/pagamentos/proximos-vencimento'],
  });

  const { data: pagamentosVencidos, isLoading: isLoadingPagamentosVencidos } = useQuery<PagamentoData[]>({
    queryKey: ['/api/pagamentos/vencidos-ou-30dias'],
  });

  const { data: clientesPF, isLoading: isLoadingClientesPF } = useQuery<ClienteData[]>({
    queryKey: ['/api/clientes/pf'],
  });

  const { data: clientesPJ, isLoading: isLoadingClientesPJ } = useQuery<ClienteData[]>({
    queryKey: ['/api/clientes/pj'],
  });

  const { data: compromissos, isLoading: isLoadingCompromissos } = useQuery<CompromissoData[]>({
    queryKey: ['/api/agenda/compromissos'],
  });

  const { data: estatisticas, isLoading: isLoadingEstatisticas } = useQuery<DashboardEstatisticasData>({
    queryKey: ['/api/dashboard/estatisticas'],
  });

  // Função para exportar dados para Excel
  const exportToExcel = () => {
    try {
      // Criar planilha com várias abas
      const wb = XLSX.utils.book_new();
  
      // Aba de distribuição por especialidades
      if (distribuicaoEspecies && distribuicaoEspecies.length > 0) {
        const especiesSheet = XLSX.utils.json_to_sheet(distribuicaoEspecies);
        XLSX.utils.book_append_sheet(wb, especiesSheet, "Distribuição por Área");
      }
  
      // Aba de projeção anual
      if (projecaoAnual && projecaoAnual.length > 0) {
        const projecaoSheet = XLSX.utils.json_to_sheet(projecaoAnual);
        XLSX.utils.book_append_sheet(wb, projecaoSheet, "Projeção Anual");
      }
  
      // Aba de métricas comparativas
      if (metricasComparativas && metricasComparativas.length > 0) {
        const metricasSheet = XLSX.utils.json_to_sheet(metricasComparativas);
        XLSX.utils.book_append_sheet(wb, metricasSheet, "Métricas Comparativas");
      }
  
      // Aba de eficiência por especialidade
      if (eficienciaEspecialidade && eficienciaEspecialidade.length > 0) {
        const eficienciaSheet = XLSX.utils.json_to_sheet(eficienciaEspecialidade);
        XLSX.utils.book_append_sheet(wb, eficienciaSheet, "Eficiência por Área");
      }
  
      // Aba de análise de custo-benefício
      if (analiseCustoBeneficio && analiseCustoBeneficio.length > 0) {
        const analiseSheet = XLSX.utils.json_to_sheet(analiseCustoBeneficio);
        XLSX.utils.book_append_sheet(wb, analiseSheet, "Análise Custo-Benefício");
      }
  
      // Aba de pagamentos próximos
      if (pagamentosProximos && pagamentosProximos.length > 0) {
        const pagamentosProximosSheet = XLSX.utils.json_to_sheet(pagamentosProximos);
        XLSX.utils.book_append_sheet(wb, pagamentosProximosSheet, "Pagamentos Próximos");
      }
  
      // Aba de pagamentos vencidos
      if (pagamentosVencidos && pagamentosVencidos.length > 0) {
        const pagamentosVencidosSheet = XLSX.utils.json_to_sheet(pagamentosVencidos);
        XLSX.utils.book_append_sheet(wb, pagamentosVencidosSheet, "Pagamentos Vencidos");
      }
  
      // Gerar e baixar o arquivo
      XLSX.writeFile(wb, `relatorio-financeiro-${format(new Date(), 'dd-MM-yyyy')}.xlsx`);
  
      toast({
        title: "Relatório exportado com sucesso",
        description: "O arquivo Excel foi gerado e baixado.",
        variant: "default",
      });
    } catch (error) {
      console.error("Erro ao exportar para Excel:", error);
      toast({
        title: "Erro ao exportar",
        description: "Não foi possível gerar o relatório.",
        variant: "destructive",
      });
    }
  };
  
  // Formatador de moeda brasileira
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };
  
  // A função calcPercentage já está definida acima

  // Cores para gráficos
  const COLORS = ['#36A2EB', '#3F8CFF', '#22C55E', '#EAB308', '#EF4444', '#8B5CF6'];

  // Formatar data para o formato brasileiro
  const formatDate = (dateString: string): string => {
    try {
      return format(parseISO(dateString), 'dd/MM/yyyy', { locale: ptBR });
    } catch (error) {
      return dateString;
    }
  };

  // Obter classe de cor para a situação do pagamento
  const getSituacaoClass = (situacao: string): string => {
    switch (situacao) {
      case 'Pago':
        return 'text-green-500';
      case 'Pendente':
        return 'text-yellow-500';
      case 'Atrasado':
        return 'text-red-500';
      default:
        return '';
    }
  };

  // Retornar o ícone apropriado para a situação do pagamento
  const getSituacaoIcon = (situacao: string) => {
    switch (situacao) {
      case 'Pago':
        return <CheckIcon className="h-4 w-4 text-green-500" />;
      case 'Pendente':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'Atrasado':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  // Função para formatar o tipo de compromisso
  const getTipoCompromissoIcon = (tipo: string) => {
    switch (tipo) {
      case 'Audiência':
        return <Users className="h-4 w-4 text-blue-500" />;
      case 'Prazo':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'Reunião':
        return <CalendarRange className="h-4 w-4 text-green-500" />;
      case 'Outro':
        return <FileText className="h-4 w-4 text-purple-500" />;
      default:
        return <BellRing className="h-4 w-4 text-gray-500" />;
    }
  };

  // Obter a classe de cor para o ícone de tendência
  const getTrendIconClass = (valor: number): string => {
    return valor >= 0 ? 'text-green-500' : 'text-red-500';
  };

  // Obter o ícone de tendência
  const getTrendIcon = (valor: number) => {
    return valor >= 0 ? 
      <TrendingUp className={`h-4 w-4 ${getTrendIconClass(valor)}`} /> : 
      <TrendingDown className={`h-4 w-4 ${getTrendIconClass(valor)}`} />;
  };

  // Renderizar carregamento
  const renderLoading = () => (
    <div className="flex justify-center items-center h-40">
      <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
    </div>
  );

  return (
    <div className="p-4 md:p-6 space-y-6 dashboard-scrollable max-h-[calc(100vh-120px)] overflow-y-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary animate-float" />
            Dashboard Financeiro
          </h1>
          <p className="text-muted-foreground">
            Análise e gestão financeira do escritório
          </p>
        </div>
        <div className="flex items-center mt-4 sm:mt-0 space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="button-modern flex items-center gap-1"
            onClick={exportToExcel}
          >
            <FileDown className="h-4 w-4" />
            <span>Exportar Relatório</span>
          </Button>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="button-modern flex items-center gap-1"
              >
                <CalendarIcon className="h-4 w-4" />
                <span>{date ? format(date, 'dd/MM/yyyy') : 'Selecione a data'}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 glass-card">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                locale={ptBR}
                className="rounded-md border-0"
              />
            </PopoverContent>
          </Popover>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="button-modern">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="glass-card">
              <DropdownMenuLabel>Opções</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate("/financeiro")}>
                <FileBarChart className="h-4 w-4 mr-2" />
                Relatórios Financeiros
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/cobrancas")}>
                <DollarSign className="h-4 w-4 mr-2" />
                Gestão de Cobranças
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Cards de estatísticas principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="modern-card card-gradient-border hover-card animate-float">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-primary" />
              Total em Processos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingKPIs ? (
              <div className="animate-pulse h-6 bg-muted rounded"></div>
            ) : (
              <div className="text-2xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                {formatCurrency(kpisData?.valor_total || 0)}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Valores totais em contratos
            </p>
          </CardContent>
        </div>
        
        <div className="modern-card card-gradient-border hover-card animate-float" style={{animationDelay: "0.1s"}}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-green-500" />
              Valores Recebidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingKPIs ? (
              <div className="animate-pulse h-6 bg-muted rounded"></div>
            ) : (
              <div className="text-2xl font-bold bg-gradient-to-r from-green-500 to-green-300 bg-clip-text text-transparent">
                {formatCurrency(kpisData?.total_recebido || 0)}
              </div>
            )}
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <span>
                {calcPercentage(kpisData?.total_recebido, kpisData?.valor_total)} do total
              </span>
            </div>
          </CardContent>
        </div>
        
        <div className="modern-card card-gradient-border hover-card animate-float" style={{animationDelay: "0.2s"}}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-yellow-500" />
              Valores a Receber
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingKPIs ? (
              <div className="animate-pulse h-6 bg-muted rounded"></div>
            ) : (
              <div className="text-2xl font-bold bg-gradient-to-r from-yellow-500 to-yellow-300 bg-clip-text text-transparent">
                {formatCurrency(kpisData?.total_pendente || 0)}
              </div>
            )}
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <span>Pagamentos pendentes não vencidos</span>
            </div>
          </CardContent>
        </div>
        
        <div className="modern-card card-gradient-border hover-card animate-float" style={{animationDelay: "0.3s"}}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              Valores Atrasados
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingKPIs ? (
              <div className="animate-pulse h-6 bg-muted rounded"></div>
            ) : (
              <div className="text-2xl font-bold bg-gradient-to-r from-red-500 to-red-300 bg-clip-text text-transparent">
                {formatCurrency(kpisData?.total_atrasado || 0)}
              </div>
            )}
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <span>
                {calcPercentage(kpisData?.total_atrasado, kpisData?.valor_total)} do total
              </span>
            </div>
          </CardContent>
        </div>
      </div>

      {/* Cards com estatísticas gerais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="modern-card hover-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-400" />
              Clientes PF
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingEstatisticas ? (
              <div className="animate-pulse h-6 bg-muted rounded"></div>
            ) : (
              <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-blue-200 bg-clip-text text-transparent">
                {estatisticas?.clientes.pf || 0}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {calcPercentage(estatisticas?.clientes?.pf, estatisticas?.clientes?.total, 0).replace('do total', 'do total de clientes')}
            </p>
          </CardContent>
        </div>
        
        <div className="modern-card hover-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-indigo-400" />
              Clientes PJ
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingEstatisticas ? (
              <div className="animate-pulse h-6 bg-muted rounded"></div>
            ) : (
              <div className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-indigo-200 bg-clip-text text-transparent">
                {estatisticas?.clientes.pj || 0}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {calcPercentage(estatisticas?.clientes?.pj, estatisticas?.clientes?.total, 0).replace('do total', 'do total de clientes')}
            </p>
          </CardContent>
        </div>
        
        <div className="modern-card hover-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FileText className="h-4 w-4 text-purple-400" />
              Total de Processos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingEstatisticas ? (
              <div className="animate-pulse h-6 bg-muted rounded"></div>
            ) : (
              <div className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-purple-200 bg-clip-text text-transparent">
                {estatisticas?.processos.total || 0}
              </div>
            )}
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <span>Processos em andamento</span>
            </div>
          </CardContent>
        </div>
        
        <div className="modern-card hover-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FileText className="h-4 w-4 text-cyan-400" />
              Processos Previdenciários
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingEstatisticas ? (
              <div className="animate-pulse h-6 bg-muted rounded"></div>
            ) : (
              <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-cyan-200 bg-clip-text text-transparent">
                {estatisticas?.processos.previdenciario || 0}
              </div>
            )}
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <span>
                {calcPercentage(estatisticas?.processos?.previdenciario, estatisticas?.processos?.total, 0).replace('do total', 'do total de processos')}
              </span>
            </div>
          </CardContent>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Distribuição por Especialidade */}
        <div className="modern-card hover-card card-gradient-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-primary" />
              Distribuição por Especialidade
            </CardTitle>
            <CardDescription>
              Valores por área de atuação jurídica
            </CardDescription>
          </CardHeader>
          <CardContent className="p-2">
            {isLoadingDistribuicao ? renderLoading() : (
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distribuicaoEspecies}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="valor"
                      label={({ nome, porcentagem }) => `${nome}: ${porcentagem ? porcentagem.toFixed(1) : '0.0'}%`}
                      labelLine={false}
                    >
                      {distribuicaoEspecies?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => formatCurrency(Number(value))}
                      labelFormatter={(index) => distribuicaoEspecies?.[index]?.nome || ''}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </div>

        {/* Gráfico de Projeção Anual */}
        <div className="modern-card hover-card card-gradient-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowUpRightIcon className="h-5 w-5 text-primary" />
              Projeção Anual de Faturamento
            </CardTitle>
            <CardDescription>
              Comparativo entre valores previstos e realizados
            </CardDescription>
          </CardHeader>
          <CardContent className="p-2">
            {isLoadingProjecao ? renderLoading() : (
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={projecaoAnual}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="mes" stroke="hsl(var(--foreground))" />
                    <YAxis 
                      tickFormatter={(value) => `R$${(value / 1000).toFixed(0)}k`}
                      stroke="hsl(var(--foreground))"
                    />
                    <Tooltip 
                      formatter={(value) => formatCurrency(Number(value))}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="previsto" 
                      stroke="#3F8CFF" 
                      activeDot={{ r: 8 }} 
                      strokeWidth={2}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="realizado" 
                      stroke="#22C55E" 
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </div>

        {/* Gráfico de Comparativo de Eficiência */}
        <div className="modern-card hover-card card-gradient-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3Icon className="h-5 w-5 text-primary" />
              Comparativo de Média Nacional
            </CardTitle>
            <CardDescription>
              Performance do escritório comparada à média nacional
            </CardDescription>
          </CardHeader>
          <CardContent className="p-2">
            {isLoadingMetricas ? renderLoading() : (
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={metricasComparativas}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="especie" stroke="hsl(var(--foreground))" />
                    <YAxis 
                      tickFormatter={(value) => `R$${(value / 1000).toFixed(0)}k`} 
                      stroke="hsl(var(--foreground))"
                    />
                    <Tooltip 
                      formatter={(value) => formatCurrency(Number(value))}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                    />
                    <Legend />
                    <Bar dataKey="media_nacional" fill="#8B5CF6" name="Média Nacional" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="escritorio" fill="#36A2EB" name="Escritório" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </div>

        {/* Gráfico de Eficiência por Especialidade */}
        <div className="modern-card hover-card card-gradient-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Eficiência por Especialidade
            </CardTitle>
            <CardDescription>
              Relação entre horas trabalhadas e valor recebido
            </CardDescription>
          </CardHeader>
          <CardContent className="p-2">
            {isLoadingEficiencia ? renderLoading() : (
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    outerRadius={90}
                    data={eficienciaEspecialidade}
                  >
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="nome" stroke="hsl(var(--foreground))" />
                    <PolarRadiusAxis stroke="hsl(var(--foreground))" />
                    <Radar
                      name="Eficiência (R$/hora)"
                      dataKey="eficiencia"
                      stroke="#22C55E"
                      fill="#22C55E"
                      fillOpacity={0.6}
                    />
                    <Tooltip 
                      formatter={(value) => `R$${Number(value).toFixed(2)}/hora`}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                    />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Análise de Custo-Benefício */}
        <div className="modern-card hover-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Análise de Custo-Benefício
            </CardTitle>
            <CardDescription>
              Relação entre custos e benefícios por especialidade
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingAnalise ? renderLoading() : (
              <div className="space-y-6">
                {analiseCustoBeneficio?.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{item.especie}</span>
                      <span className="text-sm font-medium flex items-center gap-1">
                        {item.indice?.toFixed(2) || '0.00'}
                        {getTrendIcon(item.indice || 0)}
                      </span>
                    </div>
                    <div className="w-full bg-secondary/50 h-2 rounded-full backdrop-blur-sm overflow-hidden">
                      <div 
                        className="h-2 rounded-full relative transition-all duration-500"
                        style={{ 
                          width: `${Math.min((item.indice || 0) * 20, 100)}%`,
                          backgroundColor: (item.indice || 0) >= 1 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)'
                        }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shine"></div>
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Custo: {formatCurrency(item.custo)}</span>
                      <span>Benefício: {formatCurrency(item.beneficio)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </div>

        {/* Tabela de Pagamentos Próximos */}
        <div className="modern-card hover-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-500" />
              Próximos Pagamentos
            </CardTitle>
            <CardDescription>
              Pagamentos com vencimento nos próximos 15 dias
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoadingPagamentosProximos ? renderLoading() : (
              <div className="overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-border/30 hover:bg-secondary/40">
                      <TableHead className="text-muted-foreground">Cliente</TableHead>
                      <TableHead className="text-muted-foreground">Valor</TableHead>
                      <TableHead className="text-muted-foreground text-right">Vencimento</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pagamentosProximos && pagamentosProximos.length > 0 ? (
                      pagamentosProximos.slice(0, 5).map((pagamento, index) => (
                        <TableRow key={index} className="border-b border-border/20 hover:bg-secondary/50 transition-colors">
                          <TableCell className="font-medium truncate max-w-[120px]">
                            {pagamento.cliente_nome || `Cliente #${pagamento.processo_id}`}
                          </TableCell>
                          <TableCell>
                            {formatCurrency(pagamento.valor_parcela)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              {formatDate(pagamento.data_vencimento)}
                              {getSituacaoIcon(pagamento.situacao)}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground py-6">
                          Nenhum pagamento próximo encontrado
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
            {pagamentosProximos && pagamentosProximos.length > 5 && (
              <div className="p-4 text-center">
                <Button variant="link" size="sm" onClick={() => navigate('/cobrancas')} className="text-primary hover:text-primary/80">
                  Ver todos os pagamentos
                </Button>
              </div>
            )}
          </CardContent>
        </div>

        {/* Compromissos Agendados */}
        <div className="modern-card hover-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-blue-500" />
              Compromissos Agendados
            </CardTitle>
            <CardDescription>
              Próximos compromissos e audiências
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoadingCompromissos ? renderLoading() : (
              <div className="divide-y divide-border/30">
                {compromissos && compromissos.length > 0 ? (
                  compromissos.slice(0, 5).map((compromisso, index) => (
                    <div key={index} className="p-4 hover:bg-secondary/30 transition-colors">
                      <div className="flex items-start gap-4">
                        <div className="bg-muted/30 backdrop-blur-sm rounded-full p-2 animate-float" style={{animationDelay: `${index * 0.1}s`}}>
                          {getTipoCompromissoIcon(compromisso.tipo)}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">{compromisso.titulo}</p>
                            <Badge variant="outline" className="text-xs bg-background/30 backdrop-blur-sm">
                              {compromisso.tipo}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(compromisso.data)} - {compromisso.local || "Local não especificado"}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {compromisso.cliente_nome || "Sem cliente associado"}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-muted-foreground">
                    Nenhum compromisso agendado
                  </div>
                )}
              </div>
            )}
            {compromissos && compromissos.length > 5 && (
              <div className="p-4 text-center">
                <Button variant="link" size="sm" onClick={() => navigate('/agenda')} className="text-primary hover:text-primary/80">
                  Ver agenda completa
                </Button>
              </div>
            )}
          </CardContent>
        </div>
      </div>
    </div>
  );
}