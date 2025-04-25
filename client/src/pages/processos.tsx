import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Briefcase, 
  Plus, 
  Search, 
  Filter, 
  Download, 
  CalendarClock, 
  Clock,
  Banknote,
  FileText,
  MoreHorizontal,
  Loader2,
  Edit,
  Trash2,
  Eye
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatCurrency } from "@/lib/utils";

// Componente de item de processo para a listagem
interface ProcessoListItemProps {
  id?: number;
  numero: string;
  tipo: string;
  tipoProcesso: string;
  cliente: string;
  dataInicio: string;
  fase: string;
  etapa: string;
  progresso: number;
  valorCausa: number;
  advogadoResponsavel: string;
  status: string;
}

function ProcessoListItem({ id, numero, tipo, tipoProcesso, cliente, dataInicio, fase, etapa, progresso, valorCausa, advogadoResponsavel, status }: ProcessoListItemProps) {
  const [, navigate] = useLocation();
  
  // Função para determinar a cor do badge com base no status
  const getBadgeClasses = () => {
    switch (status) {
      case "Em andamento":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "Fase Final":
        return "bg-indigo-500/10 text-indigo-500 border-indigo-500/20";
      case "Aguardando":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "Concluído":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "Arquivado":
        return "bg-slate-500/10 text-slate-500 border-slate-500/20";
      default:
        return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    }
  };

  // Função para formatar o tipo de processo para exibição
  const formatTipoProcesso = (tipo: string | undefined) => {
    if (!tipo) return "Não definido";
    
    switch (tipo.toLowerCase()) {
      case "processo":
        return "Processo Regular";
      case "exito":
        return "Processo Êxito";
      case "hibrido":
        return "Híbrido";
      default:
        return tipo;
    }
  };

  return (
    <div className="flex flex-col p-4 hover:bg-secondary/50 transition-colors">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 bg-accent/10">
            <AvatarFallback className="text-accent">
              {cliente.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium flex items-center gap-2">
              {cliente}
              <Badge 
                variant="outline" 
                className={getBadgeClasses()}
              >
                {status}
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground flex flex-wrap items-center gap-2">
              <span title={numero}>{numero.length > 10 ? `${numero.split('.')[0]}...` : numero}</span>
              <span className="inline-block w-1 h-1 rounded-full bg-muted-foreground"></span>
              <span>{tipo}</span>
              <span className="inline-block w-1 h-1 rounded-full bg-muted-foreground"></span>
              <span>Início: {dataInicio}</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap md:flex-nowrap items-center gap-4 mt-3 md:mt-0">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => id && navigate(`/processos/${id}`)}
          >
            Detalhes
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Ações</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => id && navigate(`/processos/${id}/editar`)}>
                <Edit className="h-4 w-4 mr-2" /> Editar
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => id && navigate(`/processos/${id}`)}>
                <Eye className="h-4 w-4 mr-2" /> Ver detalhes
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => id && navigate(`/gestao-processos?processo=${id}&acao=novo-andamento`)}>
                <Plus className="h-4 w-4 mr-2" /> Adicionar andamento
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">
                <Trash2 className="h-4 w-4 mr-2" /> Arquivar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <div>
          <span className="text-xs text-muted-foreground">Fase atual</span>
          <p className="text-sm font-medium">{fase}</p>
        </div>
        <div>
          <span className="text-xs text-muted-foreground">Etapa</span>
          <p className="text-sm font-medium">{etapa || "Não definida"}</p>
        </div>
        <div>
          <span className="text-xs text-muted-foreground">Tipo de Processo</span>
          <p className="text-sm font-medium">{formatTipoProcesso(tipoProcesso)}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <div>
          <span className="text-xs text-muted-foreground">Valor Total da Causa (R$)</span>
          <p className="text-sm font-medium">{formatCurrency(valorCausa)}</p>
        </div>
        <div>
          <span className="text-xs text-muted-foreground">Advogado Responsável</span>
          <p className="text-sm font-medium">{advogadoResponsavel || "Não informado"}</p>
        </div>
      </div>
      
      <div className="mt-4 flex justify-end">
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => id && navigate(`/processos/${id}`)}
        >
          <Eye className="h-3 w-3 mr-1" />
          Detalhes
        </Button>
      </div>
    </div>
  );
}

export default function ProcessosPage() {
  const [activeTab, setActiveTab] = useState("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [, navigate] = useLocation();
  
  // Buscar processos na API
  const { data: processos, isLoading, error } = useQuery({
    queryKey: ["/api/processos"],
    retry: 1,
  });
  
  // Buscar dados de referência para exibição e filtros
  const { data: especies } = useQuery({
    queryKey: ["/api/referencias/especies"],
    retry: 1,
  });
  
  const { data: fases } = useQuery({
    queryKey: ["/api/referencias/fases"],
    retry: 1,
  });
  
  const { data: clientesPF } = useQuery({
    queryKey: ["/api/clientes/pf"],
    retry: 1,
  });
  
  const { data: clientesPJ } = useQuery({
    queryKey: ["/api/clientes/pj"],
    retry: 1,
  });
  
  // Buscar dados de etapas
  const { data: etapas } = useQuery({
    queryKey: ["/api/referencias/etapas"],
    retry: 1,
  });
  
  // Funções para processar os dados
  const getClienteNome = (processo: any) => {
    if (!processo) return "Cliente não encontrado";
    
    if (processo.cliente_tipo === "PF") {
      const cliente = clientesPF?.find((c: any) => c.id === processo.cliente_id);
      return cliente ? cliente.nome_completo : "Cliente PF não encontrado";
    } else {
      const cliente = clientesPJ?.find((c: any) => c.id === processo.cliente_id);
      return cliente ? cliente.razao_social : "Cliente PJ não encontrado";
    }
  };
  
  const getEspecieNome = (id: number) => {
    if (!id || !especies) return "";
    const especie = especies.find((e: any) => e.id === id);
    return especie ? especie.nome : "";
  };
  
  const getFaseNome = (id: number) => {
    if (!id || !fases) return "";
    const fase = fases.find((f: any) => f.id === id);
    return fase ? fase.nome : "";
  };
  
  const getEtapaNome = (id: number) => {
    if (!id || !etapas) return "";
    const etapa = etapas.find((e: any) => e.id === id);
    return etapa ? etapa.nome : "";
  };
  
  // Calcular estágio do processo para indicador de progresso
  const calcularProgresso = (fase_id: number) => {
    if (!fase_id || !fases || fases.length === 0) return 20;
    
    const totalFases = fases.length;
    const faseAtual = fases.findIndex((f: any) => f.id === fase_id) + 1;
    
    return Math.max(10, Math.min(100, (faseAtual / totalFases) * 100));
  };
  
  // Determinar status do processo baseado na fase
  const determinarStatus = (fase_id: number) => {
    if (!fase_id) return "Aguardando";
    
    const progresso = calcularProgresso(fase_id);
    if (progresso >= 100) return "Concluído";
    if (progresso >= 75) return "Fase Final";
    if (progresso >= 25) return "Em andamento";
    return "Aguardando";
  };
  
  // Funções para filtrar processos por status
  const processosFiltrados = processos?.filter((processo: any) => {
    if (searchTerm) {
      return processo.numero_cnj?.toLowerCase().includes(searchTerm.toLowerCase()) ||
             getClienteNome(processo).toLowerCase().includes(searchTerm.toLowerCase()) ||
             getEspecieNome(processo.especie_id)?.toLowerCase().includes(searchTerm.toLowerCase());
    }
    return true;
  });
  
  const processosEmAndamento = processosFiltrados?.filter((processo: any) => {
    const status = determinarStatus(processo.fase_id);
    return status === "Em andamento" || status === "Fase Final";
  });
  
  const processosAguardando = processosFiltrados?.filter((processo: any) => {
    const status = determinarStatus(processo.fase_id);
    return status === "Aguardando";
  });
  
  const processosConcluidos = processosFiltrados?.filter((processo: any) => {
    const status = determinarStatus(processo.fase_id);
    return status === "Concluído";
  });
  
  // Função para gerar props do componente ProcessoListItem
  const getProcessoListItemProps = (processo: any, status: string, dataFormatada: string): ProcessoListItemProps => {
    // Determinar o valor total da causa - usar valor_total_causa se disponível, caso contrário usa valor_causa
    const valorTotalProcesso = processo.valor_total_causa ? 
      (typeof processo.valor_total_causa === 'string' ? 
        parseFloat(processo.valor_total_causa) : 
        Number(processo.valor_total_causa)) 
      : processo.valor_causa || 0;
    
    return {
      id: processo.id,
      numero: processo.numero_cnj || "Sem número CNJ",
      tipo: getEspecieNome(processo.especie_id) || processo.tipo_processo,
      tipoProcesso: processo.tipo_processo || "Processo",
      cliente: getClienteNome(processo),
      dataInicio: dataFormatada,
      fase: getFaseNome(processo.fase_id) || "Sem fase",
      etapa: getEtapaNome(processo.etapa_id) || "Não definida",
      progresso: calcularProgresso(processo.fase_id),
      valorCausa: valorTotalProcesso,
      advogadoResponsavel: processo.advogado_responsavel || "Não informado",
      status: status
    };
  };
  
  // Calcular valores totais para os cards de resumo
  const totalValorCausas = processosFiltrados?.reduce((acc: number, processo: any) => {
    // Garantir que o valor seja um número, pois vem como string do backend
    const valorTotalCausa = processo.valor_total_causa ? 
      (typeof processo.valor_total_causa === 'string' ? 
        parseFloat(processo.valor_total_causa) : 
        Number(processo.valor_total_causa)) : 0;
    
    console.log(`Processo ${processo.id}: Valor total da causa = ${valorTotalCausa}`);
    return acc + valorTotalCausa;
  }, 0) || 0;
  
  console.log('Valor total das causas calculado:', totalValorCausas);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <Briefcase className="h-7 w-7 text-accent" />
                Processos
              </h1>
              <p className="text-muted-foreground">Gerencie todos os seus processos e acompanhe seu progresso</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>Exportar</span>
              </Button>
              <Button 
                className="flex items-center gap-2"
                onClick={() => navigate("/processos/novo")}
              >
                <Plus className="h-4 w-4" />
                <span>Novo Processo</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Tabs e conteúdo */}
        <div className="mt-6">
          <Tabs defaultValue="todos" onValueChange={setActiveTab}>
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <TabsList>
                <TabsTrigger value="todos">Todos</TabsTrigger>
                <TabsTrigger value="andamento">Em Andamento</TabsTrigger>
                <TabsTrigger value="aguardando">Aguardando</TabsTrigger>
                <TabsTrigger value="concluidos">Concluídos</TabsTrigger>
                <TabsTrigger value="arquivados">Arquivados</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="text" 
                    placeholder="Buscar processos..." 
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="ml-3 text-muted-foreground">Carregando processos...</span>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-destructive mb-2">Erro ao carregar processos</p>
                <p className="text-muted-foreground">Por favor, tente novamente mais tarde.</p>
              </div>
            ) : (
              <>
                {/* Tab Content: Todos */}
                <TabsContent value="todos" className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="bg-blue-500/10 border-blue-500/20">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-medium text-blue-500">Em Andamento</p>
                            <h3 className="text-2xl font-bold mt-1">
                              {processosEmAndamento?.length || 0}
                            </h3>
                          </div>
                          <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500">
                            <Clock className="h-4 w-4" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-amber-500/10 border-amber-500/20">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-medium text-amber-500">Aguardando</p>
                            <h3 className="text-2xl font-bold mt-1">
                              {processosAguardando?.length || 0}
                            </h3>
                          </div>
                          <div className="h-8 w-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500">
                            <CalendarClock className="h-4 w-4" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-emerald-500/10 border-emerald-500/20">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-medium text-emerald-500">Concluídos</p>
                            <h3 className="text-2xl font-bold mt-1">
                              {processosConcluidos?.length || 0}
                            </h3>
                          </div>
                          <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                            <FileText className="h-4 w-4" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-accent/10 border-accent/20">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-medium text-accent">Valor Total das Causas</p>
                            <h3 className="text-2xl font-bold mt-1">
                              {formatCurrency(totalValorCausas)}
                            </h3>
                          </div>
                          <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                            <Banknote className="h-4 w-4" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
              
                  <Card className="overflow-hidden">
                    <CardHeader className="py-4">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg font-sans">Listagem de Processos</CardTitle>
                        <div className="text-sm text-muted-foreground">
                          Mostrando {processosFiltrados?.length || 0} processo(s)
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      {processosFiltrados?.length === 0 ? (
                        <div className="py-8 text-center">
                          <p className="text-muted-foreground">
                            Nenhum processo encontrado.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 divide-y divide-background">
                          {processosFiltrados?.map((processo: any) => {
                            const status = determinarStatus(processo.fase_id);
                            const dataFormatada = processo.data_requerimento ? 
                              new Date(processo.data_requerimento).toLocaleDateString('pt-BR') : 
                              "N/D";
                              
                            return (
                              <ProcessoListItem 
                                key={processo.id}
                                id={processo.id}
                                numero={processo.numero_cnj || "Sem número CNJ"}
                                tipo={getEspecieNome(processo.especie_id) || processo.tipo_processo}
                                cliente={getClienteNome(processo)}
                                dataInicio={dataFormatada}
                                fase={getFaseNome(processo.fase_id) || "Sem fase"}
                                progresso={calcularProgresso(processo.fase_id)}
                                valorCausa={processo.valor_causa || 0}
                                status={status}
                              />
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                
                {/* Tab Content: Andamento */}
                <TabsContent value="andamento" className="mt-6">
                  <Card className="overflow-hidden">
                    <CardHeader className="py-4">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg font-sans">Processos em Andamento</CardTitle>
                        <div className="text-sm text-muted-foreground">
                          Mostrando {processosEmAndamento?.length || 0} processo(s)
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      {processosEmAndamento?.length === 0 ? (
                        <div className="py-8 text-center">
                          <p className="text-muted-foreground">
                            Nenhum processo em andamento encontrado.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 divide-y divide-background">
                          {processosEmAndamento?.map((processo: any) => {
                            const status = determinarStatus(processo.fase_id);
                            const dataFormatada = processo.data_requerimento ? 
                              new Date(processo.data_requerimento).toLocaleDateString('pt-BR') : 
                              "N/D";
                              
                            return (
                              <ProcessoListItem 
                                key={processo.id}
                                id={processo.id}
                                numero={processo.numero_cnj || "Sem número CNJ"}
                                tipo={getEspecieNome(processo.especie_id) || processo.tipo_processo}
                                cliente={getClienteNome(processo)}
                                dataInicio={dataFormatada}
                                fase={getFaseNome(processo.fase_id) || "Sem fase"}
                                progresso={calcularProgresso(processo.fase_id)}
                                valorCausa={processo.valor_causa || 0}
                                status={status}
                              />
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                
                {/* Tab Content: Aguardando */}
                <TabsContent value="aguardando" className="mt-6">
                  <Card className="overflow-hidden">
                    <CardHeader className="py-4">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg font-sans">Processos Aguardando</CardTitle>
                        <div className="text-sm text-muted-foreground">
                          Mostrando {processosAguardando?.length || 0} processo(s)
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      {processosAguardando?.length === 0 ? (
                        <div className="py-8 text-center">
                          <p className="text-muted-foreground">
                            Nenhum processo aguardando encontrado.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 divide-y divide-background">
                          {processosAguardando?.map((processo: any) => {
                            const status = determinarStatus(processo.fase_id);
                            const dataFormatada = processo.data_requerimento ? 
                              new Date(processo.data_requerimento).toLocaleDateString('pt-BR') : 
                              "N/D";
                              
                            return (
                              <ProcessoListItem 
                                key={processo.id}
                                id={processo.id}
                                numero={processo.numero_cnj || "Sem número CNJ"}
                                tipo={getEspecieNome(processo.especie_id) || processo.tipo_processo}
                                cliente={getClienteNome(processo)}
                                dataInicio={dataFormatada}
                                fase={getFaseNome(processo.fase_id) || "Sem fase"}
                                progresso={calcularProgresso(processo.fase_id)}
                                valorCausa={processo.valor_causa || 0}
                                status={status}
                              />
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                
                {/* Tab Content: Concluídos */}
                <TabsContent value="concluidos" className="mt-6">
                  <Card className="overflow-hidden">
                    <CardHeader className="py-4">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg font-sans">Processos Concluídos</CardTitle>
                        <div className="text-sm text-muted-foreground">
                          Mostrando {processosConcluidos?.length || 0} processo(s)
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      {processosConcluidos?.length === 0 ? (
                        <div className="py-8 text-center">
                          <p className="text-muted-foreground">
                            Nenhum processo concluído encontrado.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 divide-y divide-background">
                          {processosConcluidos?.map((processo: any) => {
                            const status = determinarStatus(processo.fase_id);
                            const dataFormatada = processo.data_requerimento ? 
                              new Date(processo.data_requerimento).toLocaleDateString('pt-BR') : 
                              "N/D";
                              
                            return (
                              <ProcessoListItem 
                                key={processo.id}
                                id={processo.id}
                                numero={processo.numero_cnj || "Sem número CNJ"}
                                tipo={getEspecieNome(processo.especie_id) || processo.tipo_processo}
                                cliente={getClienteNome(processo)}
                                dataInicio={dataFormatada}
                                fase={getFaseNome(processo.fase_id) || "Sem fase"}
                                progresso={calcularProgresso(processo.fase_id)}
                                valorCausa={processo.valor_causa || 0}
                                status={status}
                              />
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                
                {/* Tab Content: Arquivados */}
                <TabsContent value="arquivados" className="mt-6">
                  <Card className="overflow-hidden">
                    <CardHeader className="py-4">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg font-sans">Processos Arquivados</CardTitle>
                        <div className="text-sm text-muted-foreground">
                          Mostrando 0 processo(s)
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="py-8 text-center">
                        <p className="text-muted-foreground">
                          Nenhum processo arquivado encontrado.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </>
            )}
          </Tabs>
        </div>
      </main>
    </div>
  );
}