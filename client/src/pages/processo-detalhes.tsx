import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  ChevronLeft,
  FileText,
  Calendar,
  CircleDollarSign,
  Briefcase,
  GanttChartSquare,
  ShieldCheck,
  ClipboardList,
  UserCircle,
  Building,
  Scale,
  ArrowLeft,
  Edit,
  MoreHorizontal,
  DownloadCloud,
  UserCheck,
  Bookmark,
  PlusCircle
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency, formatDate } from "@/lib/utils";
import AndamentoList from "@/components/andamento-processo/andamento-list";

export default function ProcessoDetalhes() {
  const params = useParams();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("informacoes");
  const { toast } = useToast();
  
  const { data: processo, isLoading, error } = useQuery({
    queryKey: ["/api/processos", params.id],
    enabled: !!params.id,
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/processos/${params.id}`);
      return await res.json();
    },
  });

  // Buscar dados de referência
  const { data: gruposAcao } = useQuery({
    queryKey: ["/api/referencias/grupo-acoes"],
    enabled: !!processo,
  });

  const { data: especies } = useQuery({
    queryKey: ["/api/referencias/especies"],
    enabled: !!processo,
  });

  const { data: especiesDetalhadas } = useQuery({
    queryKey: ["/api/referencias/especies-detalhadas"],
    enabled: !!processo,
  });

  const { data: escritorios } = useQuery({
    queryKey: ["/api/referencias/escritorios"],
    enabled: !!processo,
  });

  const { data: destinos } = useQuery({
    queryKey: ["/api/referencias/destinos"],
    enabled: !!processo,
  });

  const { data: tiposAcao } = useQuery({
    queryKey: ["/api/referencias/tipos-acao"],
    enabled: !!processo,
  });

  const { data: fases } = useQuery({
    queryKey: ["/api/referencias/fases"],
    enabled: !!processo,
  });

  const { data: etapas } = useQuery({
    queryKey: ["/api/referencias/etapas"],
    enabled: !!processo,
  });

  const { data: tiposPagamento } = useQuery({
    queryKey: ["/api/referencias/tipos-pagamento"],
    enabled: !!processo,
  });

  const { data: formasPagamento } = useQuery({
    queryKey: ["/api/referencias/formas-pagamento"],
    enabled: !!processo,
  });

  const { data: opcoesPagamento } = useQuery({
    queryKey: ["/api/referencias/opcoes-pagamento"],
    enabled: !!processo,
  });
  
  const { data: numeroParcelas } = useQuery({
    queryKey: ["/api/referencias/numero-parcelas"],
    enabled: !!processo,
  });

  const { data: clientesPF } = useQuery({
    queryKey: ["/api/clientes/pf"],
    enabled: !!processo && processo.cliente_tipo === "PF",
  });

  const { data: clientesPJ } = useQuery({
    queryKey: ["/api/clientes/pj"],
    enabled: !!processo && processo.cliente_tipo === "PJ",
  });
  
  // Buscar pagamentos do processo
  const { data: pagamentos = [] } = useQuery({
    queryKey: ["/api/processos", params.id, "pagamentos"],
    enabled: !!params.id,
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/processos/${params.id}/pagamentos`);
      return await res.json();
    },
  });

  // Funções auxiliares para obter nomes de referências
  const getGrupoAcaoNome = (id: number) => {
    if (!id || !gruposAcao) return "Não definido";
    const grupo = gruposAcao.find((g: any) => g.id === id);
    return grupo ? grupo.nome : "Não definido";
  };

  const getEspecieNome = (id: number) => {
    if (!id || !especies) return "Não definido";
    const especie = especies.find((e: any) => e.id === id);
    return especie ? especie.nome : "Não definido";
  };

  const getEspecieDetalhadaNome = (id: number) => {
    if (!id || !especiesDetalhadas) return "Não definido";
    const especieDetalhada = especiesDetalhadas.find((e: any) => e.id === id);
    return especieDetalhada ? especieDetalhada.nome : "Não definido";
  };

  const getEscritorioNome = (id: number) => {
    if (!id || !escritorios) return "Não definido";
    const escritorio = escritorios.find((e: any) => e.id === id);
    return escritorio ? escritorio.nome : "Não definido";
  };

  const getDestinoNome = (id: number) => {
    if (!id || !destinos) return "Não definido";
    const destino = destinos.find((d: any) => d.id === id);
    return destino ? destino.nome : "Não definido";
  };

  const getTipoAcaoNome = (id: number) => {
    if (!id || !tiposAcao) return "Não definido";
    const tipoAcao = tiposAcao.find((t: any) => t.id === id);
    return tipoAcao ? tipoAcao.nome : "Não definido";
  };

  const getFaseNome = (id: number) => {
    if (!id || !fases) return "Não definido";
    const fase = fases.find((f: any) => f.id === id);
    return fase ? fase.nome : "Não definido";
  };

  const getEtapaNome = (id: number) => {
    if (!id || !etapas) return "Não definido";
    const etapa = etapas.find((e: any) => e.id === id);
    return etapa ? etapa.nome : "Não definido";
  };

  const getTipoPagamentoNome = (id: number) => {
    if (!id || !tiposPagamento) return "Não definido";
    const tipoPagamento = tiposPagamento.find((t: any) => t.id === id);
    return tipoPagamento ? tipoPagamento.nome : "Não definido";
  };

  const getFormaPagamentoNome = (id: number) => {
    if (!id || !formasPagamento) return "Não definido";
    const formaPagamento = formasPagamento.find((f: any) => f.id === id);
    return formaPagamento ? formaPagamento.nome : "Não definido";
  };

  const getOpcaoPagamentoNome = (id: number) => {
    if (!id || !opcoesPagamento) return "Não definido";
    const opcaoPagamento = opcoesPagamento.find((o: any) => o.id === id);
    return opcaoPagamento ? opcaoPagamento.nome : "Não definido";
  };
  
  const getNumeroParcelas = (id: number) => {
    if (!id || !numeroParcelas) return "Não definido";
    const parcela = numeroParcelas.find((p: any) => p.id === id);
    return parcela ? parcela.nome : "Não definido";
  };

  const getClienteNome = () => {
    if (!processo) return "Cliente não encontrado";
    
    if (processo.cliente_tipo === "PF") {
      const cliente = clientesPF?.find((c: any) => c.id === processo.cliente_id);
      return cliente ? cliente.nome_completo : "Cliente PF não encontrado";
    } else {
      const cliente = clientesPJ?.find((c: any) => c.id === processo.cliente_id);
      return cliente ? cliente.razao_social : "Cliente PJ não encontrado";
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
          <header className="pt-16 md:pt-6 pb-4">
            <div className="flex items-center">
              <Button variant="ghost" onClick={() => navigate("/processos")}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
            </div>
          </header>
          <div className="flex items-center justify-center h-[50vh]">
            <div className="text-center">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">Carregando detalhes do processo...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !processo) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
          <header className="pt-16 md:pt-6 pb-4">
            <div className="flex items-center">
              <Button variant="ghost" onClick={() => navigate("/processos")}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
            </div>
          </header>
          <div className="flex items-center justify-center h-[50vh]">
            <div className="text-center">
              <p className="text-destructive mb-2">Erro ao carregar o processo</p>
              <p className="text-muted-foreground mb-4">Não foi possível obter os detalhes deste processo.</p>
              <Button onClick={() => navigate("/processos")}>Voltar para a lista</Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const dataInicio = processo.data_requerimento ? new Date(processo.data_requerimento).toLocaleDateString('pt-BR') : "Não definida";
  const parcelas = [
    { data: processo.data_vencimento_parcela_1, pagamento: processo.data_pagamento_parcela_1, valor: processo.valor_parcela_1 },
    { data: processo.data_vencimento_parcela_2, pagamento: processo.data_pagamento_parcela_2, valor: processo.valor_parcela_2 },
    { data: processo.data_vencimento_parcela_3, pagamento: processo.data_pagamento_parcela_3, valor: processo.valor_parcela_3 },
    { data: processo.data_vencimento_parcela_4, pagamento: processo.data_pagamento_parcela_4, valor: processo.valor_parcela_4 },
    { data: processo.data_vencimento_parcela_5, pagamento: processo.data_pagamento_parcela_5, valor: processo.valor_parcela_5 },
    { data: processo.data_vencimento_parcela_6, pagamento: processo.data_pagamento_parcela_6, valor: processo.valor_parcela_6 },
  ].filter(p => p.data);

  // Status do processo
  const getStatusBadge = () => {
    // Calcular progresso
    if (!processo.fase_id || !fases) return { label: "Aguardando", classes: "bg-amber-500/10 text-amber-500 border-amber-500/20" };
    
    const totalFases = fases.length;
    const faseAtual = fases.findIndex((f: any) => f.id === processo.fase_id) + 1;
    const progresso = Math.max(10, Math.min(100, (faseAtual / totalFases) * 100));
    
    if (progresso >= 100) return { label: "Concluído", classes: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" };
    if (progresso >= 75) return { label: "Fase Final", classes: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20" };
    if (progresso >= 25) return { label: "Em andamento", classes: "bg-blue-500/10 text-blue-500 border-blue-500/20" };
    return { label: "Aguardando", classes: "bg-amber-500/10 text-amber-500 border-amber-500/20" };
  };

  const status = getStatusBadge();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex items-center mb-4">
            <Button variant="ghost" onClick={() => navigate("/processos")} className="mr-2">
              <ChevronLeft className="h-4 w-4 mr-1" />
              Voltar
            </Button>
            
            <Badge 
              variant="outline" 
              className={status.classes}
            >
              {status.label}
            </Badge>
            
            <div className="ml-auto flex items-center gap-2">
              <Button 
                variant="outline" 
                className="flex items-center gap-2"
                onClick={async () => {
                  try {
                    // Mostrar toast de loading
                    toast({
                      title: "Criando andamento...",
                      description: "Aguarde enquanto criamos um novo andamento para este processo.",
                    });
                    
                    // Chamar API para criar andamento automático
                    const response = await apiRequest('POST', `/api/processos/${processo.id}/andamento-automatico`);
                    
                    if (!response.ok) {
                      const erro = await response.json();
                      throw new Error(erro.error || "Erro ao criar andamento");
                    }
                    
                    const novoAndamento = await response.json();
                    
                    // Navegação para a página de gestão com andamento já criado
                    const params = new URLSearchParams({
                      processo_id: processo.id.toString(),
                      andamento_criado: novoAndamento.id.toString()
                    });
                    
                    // Mostrar toast de sucesso
                    toast({
                      title: "Andamento criado com sucesso!",
                      description: "Um novo andamento foi criado para este processo."
                    });
                    
                    // Navegar para página de gestão de processos
                    navigate(`/gestao-processos?${params.toString()}`);
                  } catch (error) {
                    // Mostrar mensagem de erro
                    toast({
                      title: "Erro ao criar andamento",
                      description: (error as Error).message,
                      variant: "destructive"
                    });
                  }
                }}
              >
                <PlusCircle className="h-4 w-4" />
                <span>Adicionar andamento</span>
              </Button>
              
              <Button variant="outline" className="flex items-center gap-2">
                <DownloadCloud className="h-4 w-4" />
                <span>Exportar</span>
              </Button>
              
              <Button 
                className="flex items-center gap-2"
                onClick={() => navigate(`/processos/${processo.id}/editar`)}
              >
                <Edit className="h-4 w-4" />
                <span>Editar</span>
              </Button>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold">
                {getClienteNome()}
              </h1>
              <div className="flex items-center text-muted-foreground mt-1 flex-wrap gap-1 md:gap-3">
                <span className="text-sm">Processo: {processo.numero_cnj || "Sem número CNJ"}</span>
                <span className="hidden md:inline">•</span>
                <span className="text-sm">Iniciado em: {dataInicio}</span>
                <span className="hidden md:inline">•</span>
                <span className="text-sm">Valor: {formatCurrency(processo.valor_causa || 0)}</span>
              </div>
            </div>
          </div>
        </header>
        
        <Tabs defaultValue="informacoes" value={activeTab} onValueChange={setActiveTab} className="mt-6">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:w-[600px]">
            <TabsTrigger value="informacoes">Informações</TabsTrigger>
            <TabsTrigger value="documentos">Documentos</TabsTrigger>
            <TabsTrigger value="pagamentos">Pagamentos</TabsTrigger>
            <TabsTrigger value="historico">Histórico do Processo</TabsTrigger>
          </TabsList>
          
          <TabsContent value="informacoes" className="mt-6 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-accent" />
                  Informações do Processo
                </CardTitle>
                <CardDescription>
                  Dados gerais do processo judicial ou administrativo
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Grupo 1: Classificação do Processo */}
                <div>
                  <h3 className="text-sm font-medium mb-3">Classificação do Processo</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Tipo de Processo</p>
                      <p className="font-medium">{processo.tipo_processo}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Grupo de Ação</p>
                      <p className="font-medium">{getGrupoAcaoNome(processo.grupo_acao_id)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Tipo de Ação</p>
                      <p className="font-medium">{getTipoAcaoNome(processo.tipo_acao_id)}</p>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                {/* Grupo 2: Categorização Jurídica */}
                <div>
                  <h3 className="text-sm font-medium mb-3">Categorização Jurídica</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Espécie</p>
                      <p className="font-medium">{getEspecieNome(processo.especie_id)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Espécie Detalhada</p>
                      <p className="font-medium">{getEspecieDetalhadaNome(processo.especie_detalhada_id)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Escritório</p>
                      <p className="font-medium">{getEscritorioNome(processo.escritorio_id)}</p>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                {/* Grupo 3: Números e Identificação */}
                <div>
                  <h3 className="text-sm font-medium mb-3">Números e Protocolos</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Número CNJ</p>
                      <p className="font-medium">{processo.numero_cnj || "Não informado"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Número de Protocolo</p>
                      <p className="font-medium">{processo.numero_protocolo || "Não informado"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Processo Originário</p>
                      <p className="font-medium">{processo.processo_originario || "Não informado"}</p>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                {/* Grupo 4: Andamento */}
                <div>
                  <h3 className="text-sm font-medium mb-3">Andamento</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Fase</p>
                      <p className="font-medium">{getFaseNome(processo.fase_id)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Etapa</p>
                      <p className="font-medium">{getEtapaNome(processo.etapa_id)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Data de Requerimento</p>
                      <p className="font-medium">{dataInicio}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Scale className="h-5 w-5 text-accent" />
                  Partes Envolvidas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-line">{processo.partes_envolvidas || "Não informado"}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CircleDollarSign className="h-5 w-5 text-accent" />
                  Informações Financeiras
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Valor da Causa</p>
                    <p className="font-medium">{formatCurrency(processo.valor_causa || 0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Valor dos Honorários</p>
                    <p className="font-medium">{formatCurrency(processo.valor_honorarios || 0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Percentual de Êxito</p>
                    <p className="font-medium">{processo.percentual_exito ? `${processo.percentual_exito}%` : "Não definido"}</p>
                  </div>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Tipo de Pagamento</p>
                    <p className="font-medium">{getTipoPagamentoNome(processo.tipo_pagamento_id)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Forma de Pagamento</p>
                    <p className="font-medium">{getFormaPagamentoNome(processo.forma_pagamento_id)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Opção de Pagamento</p>
                    <p className="font-medium">{getOpcaoPagamentoNome(processo.opcao_pagamento_id)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Número de Parcelas</p>
                    <p className="font-medium">{getNumeroParcelas(processo.numero_parcelas_id)}</p>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-sm font-medium mb-3">Parcelas e Vencimentos</h3>
                  
                  {parcelas.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div className="font-medium">Data Vencimento</div>
                      <div className="font-medium">Data Pagamento</div>
                      <div className="font-medium">Valor</div>
                      
                      {parcelas.map((parcela, index) => (
                        <>
                          <div key={`venc-info-${index}`}>{parcela.data ? new Date(parcela.data).toLocaleDateString('pt-BR') : "—"}</div>
                          <div key={`pag-info-${index}`}>{parcela.pagamento ? new Date(parcela.pagamento).toLocaleDateString('pt-BR') : "Pendente"}</div>
                          <div key={`val-info-${index}`}>{formatCurrency(parcela.valor || 0)}</div>
                        </>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Nenhuma parcela registrada.</p>
                  )}
                </div>
              </CardContent>
            </Card>
            
            {processo.anotacoes && (() => {
              // Filtrar anotações removendo registros de pagamento
              const anotacoesFiltradas = processo.anotacoes
                .split('\n')
                .filter((linha: string) => {
                  // Filtrar todos os tipos de registros de pagamento
                  return !(
                    linha.match(/Pagamento parcela|pago em|Pago/i) || // Padrões gerais
                    linha.match(/\[\d{4}-\d{2}-\d{2}\].*Pagamento/i) || // Registros com data no formato [YYYY-MM-DD]
                    linha.match(/\[\d{2}\/\d{2}\/\d{4}\].*Pagamento/i) || // Registros com data no formato [DD/MM/YYYY]
                    linha.match(/Pagamento da parcela/i) || // Pagamentos de parcela específica
                    linha.match(/parcela \d+:.* pago/i) || // Notações de parcela paga
                    linha.match(/parcela \d+: pago/i) || // Variação de notação de parcela paga
                    linha.match(/parcela \d+/i) || // Menção a parcelas em geral
                    linha.match(/^$/) || // Linhas vazias
                    linha.match(/\[\d{4}-\d{2}-\d{2}\] Pagamento parcela \d+: pago em \d{2}\/\d{2}\/\d{4}/i) // Formato exato da imagem
                  );
                })
                .join('\n');
              
              // Só exibe o card se houver anotações após a filtragem
              return anotacoesFiltradas.trim() ? (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <ClipboardList className="h-5 w-5 text-accent" />
                      Anotações
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="whitespace-pre-line">
                      {anotacoesFiltradas}
                    </div>
                  </CardContent>
                </Card>
              ) : null;
            })()}
          </TabsContent>
          
          <TabsContent value="documentos" className="mt-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5 text-accent" />
                  Documentos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border border-dashed p-8 text-center">
                  <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <h3 className="font-medium mb-1">Documentos do Processo</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {processo.documentos || "Nenhum documento anexado até o momento."}
                  </p>
                  <Button>
                    Adicionar Documento
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="pagamentos" className="mt-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CircleDollarSign className="h-5 w-5 text-accent" />
                  Pagamentos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Tipo de Pagamento</p>
                      <p className="font-medium">{getTipoPagamentoNome(processo.tipo_pagamento_id)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Forma de Pagamento</p>
                      <p className="font-medium">{getFormaPagamentoNome(processo.forma_pagamento_id)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Opção de Pagamento</p>
                      <p className="font-medium">{getOpcaoPagamentoNome(processo.opcao_pagamento_id)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Número de Parcelas</p>
                      <p className="font-medium">{getNumeroParcelas(processo.numero_parcelas_id)}</p>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h3 className="text-sm font-medium mb-3">Parcelas e Vencimentos</h3>
                    
                    {parcelas.length > 0 ? (
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div className="font-medium">Data Vencimento</div>
                        <div className="font-medium">Data Pagamento</div>
                        <div className="font-medium">Valor</div>
                        
                        {parcelas.map((parcela, index) => (
                          <>
                            <div key={`venc-${index}`}>{parcela.data ? new Date(parcela.data).toLocaleDateString('pt-BR') : "—"}</div>
                            <div key={`pag-${index}`}>{parcela.pagamento ? new Date(parcela.pagamento).toLocaleDateString('pt-BR') : "Pendente"}</div>
                            <div key={`val-${index}`}>{formatCurrency(parcela.valor || 0)}</div>
                          </>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Nenhuma parcela registrada.</p>
                    )}
                  </div>
                  
                  <Separator className="mt-6 mb-3" />
                  
                  <div>
                    <h3 className="text-sm font-medium mb-3">Histórico de Pagamentos</h3>
                    
                    {pagamentos.length > 0 ? (
                      <div className="grid grid-cols-4 gap-2 text-sm overflow-x-auto">
                        <div className="font-medium">Parcela</div>
                        <div className="font-medium">Data de Pagamento</div>
                        <div className="font-medium">Valor</div>
                        <div className="font-medium">Forma de Pagamento</div>
                        
                        {pagamentos.map((pagamento: any, index: number) => (
                          <React.Fragment key={`pagamento-${index}`}>
                            <div>Parcela {pagamento.numero_parcela}</div>
                            <div>{pagamento.data_pagamento ? new Date(pagamento.data_pagamento).toLocaleDateString('pt-BR') : 'N/D'}</div>
                            <div>{formatCurrency(Number(pagamento.valor_parcela) || 0)}</div>
                            <div>{pagamento.forma_pagamento_nome || getFormaPagamentoNome(pagamento.forma_pagamento_id)}</div>
                          </React.Fragment>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Nenhum pagamento registrado.</p>
                    )}
                  </div>
                  
                  <div className="pt-4">
                    <Button 
                      variant="outline"
                      onClick={() => navigate(`/cobrancas?processo=${processo.id}`)}
                    >
                      Registrar Novo Pagamento
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="historico" className="mt-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <GanttChartSquare className="h-5 w-5 text-accent" />
                  Andamentos do Processo
                </CardTitle>
                <CardDescription>
                  Registros de movimentação e atualização do processo
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {processo && params.id && (
                  <AndamentoList processoId={parseInt(params.id)} />
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}