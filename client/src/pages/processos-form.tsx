import { useState, useEffect } from "react";
import { useLocation, useParams, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Briefcase, 
  ArrowLeft, 
  Save, 
  Loader2, 
  Info, 
  Calendar, 
  FileText,
  DollarSign,
  User,
  Scale,
  Gavel,
  ClipboardList,
  BookText,
  Building2,
  Clock
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { formatCurrency } from "@/lib/utils";

// Schema para validação do formulário
const processoFormSchema = z.object({
  tipo_processo: z.enum(["Processo", "Processo_Êxito", "Processo_Híbrido"], {
    required_error: "Selecione o tipo de processo",
  }),
  cliente_tipo: z.enum(["PF", "PJ"], {
    required_error: "Selecione o tipo de cliente",
  }),
  cliente_id: z.coerce.number({
    required_error: "Selecione o cliente",
    invalid_type_error: "Selecione um cliente válido",
  }),
  advogado_responsavel_id: z.coerce.number({
    required_error: "Selecione o advogado responsável"
  }).optional().nullable(),
  vara_tribunal: z.string().optional().nullable(),
  comarca: z.string().optional().nullable(),
  grupo_acao_id: z.coerce.number().optional().nullable(),
  especie_id: z.coerce.number().optional().nullable(),
  especie_detalhada_id: z.coerce.number().optional().nullable(),
  escritorio_id: z.coerce.number().optional().nullable(),
  destino_id: z.coerce.number().optional().nullable(),
  tipo_acao_id: z.coerce.number().optional().nullable(),
  fase_id: z.coerce.number().optional().nullable(),
  etapa_id: z.coerce.number().optional().nullable(),
  numero_cnj: z.string().optional().nullable(),
  numero_protocolo: z.string().optional().nullable(),
  processo_originario: z.string().optional().nullable(),
  data_requerimento: z.string().optional().nullable(),
  documentos: z.string().optional().nullable(),
  valor_causa: z.coerce.number().optional().nullable(),
  valor_honorarios: z.coerce.number().optional().nullable(),
  percentual_exito: z.coerce.number().optional().nullable(),
  valor_total_causa: z.coerce.number().optional().nullable(),
  tipo_pagamento_id: z.coerce.number().optional().nullable(),
  forma_pagamento_id: z.coerce.number().optional().nullable(),
  opcao_pagamento_id: z.coerce.number().optional().nullable(),
  numero_parcelas_id: z.coerce.number().optional().nullable(),
  partes_envolvidas: z.string().optional(),
  anotacoes: z.string().optional(),
  data_vencimento_parcela_1: z.string().optional().nullable(),
  data_pagamento_parcela_1: z.string().optional().nullable(),
  valor_parcela_1: z.coerce.number().optional().nullable(),
});

type ProcessoFormValues = z.infer<typeof processoFormSchema>;

// Tipo ProcessoFormValues definido acima

export default function ProcessoForm() {
  const [, navigate] = useLocation();
  const params = useParams();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("dados-principais");
  const [isEditMode] = useState(!!params.id);
  
  // Buscar clientes PF e PJ
  const { data: clientesPF, isLoading: isLoadingClientesPF } = useQuery({
    queryKey: ["/api/clientes/pf"],
    retry: 1,
  });
  
  const { data: clientesPJ, isLoading: isLoadingClientesPJ } = useQuery({
    queryKey: ["/api/clientes/pj"],
    retry: 1,
  });

  // Buscar dados de referência para os selects
  const { data: gruposAcao = [], isLoading: isLoadingGruposAcao } = useQuery({
    queryKey: ["/api/referencias/grupo-acoes"],
    retry: 1
  });
  
  const { data: especies = [], isLoading: isLoadingEspecies } = useQuery({
    queryKey: ["/api/referencias/especies"],
    retry: 1
  });
  
  const { data: especiesDetalhadas = [], isLoading: isLoadingEspeciesDetalhadas } = useQuery({
    queryKey: ["/api/referencias/especies-detalhadas"],
    retry: 1
  });
  
  const { data: escritorios = [], isLoading: isLoadingEscritorios } = useQuery({
    queryKey: ["/api/referencias/escritorios"],
    retry: 1
  });
  
  const { data: destinos = [], isLoading: isLoadingDestinos } = useQuery({
    queryKey: ["/api/referencias/destinos"],
    retry: 1
  });
  
  const { data: tiposAcao = [], isLoading: isLoadingTiposAcao } = useQuery({
    queryKey: ["/api/referencias/tipos-acao"],
    retry: 1
  });
  
  const { data: fases = [], isLoading: isLoadingFases } = useQuery({
    queryKey: ["/api/referencias/fases"],
    retry: 1
  });
  
  const { data: etapas = [], isLoading: isLoadingEtapas } = useQuery({
    queryKey: ["/api/referencias/etapas"],
    retry: 1
  });
  
  const { data: tiposPagamento = [], isLoading: isLoadingTiposPagamento } = useQuery({
    queryKey: ["/api/referencias/tipos-pagamento"],
    retry: 1
  });
  
  const { data: formasPagamento = [], isLoading: isLoadingFormasPagamento } = useQuery({
    queryKey: ["/api/referencias/formas-pagamento"],
    retry: 1
  });
  
  const { data: opcoesPagamento = [], isLoading: isLoadingOpcoesPagamento } = useQuery({
    queryKey: ["/api/referencias/opcoes-pagamento"],
    retry: 1
  });
  
  const { data: numeroParcelas = [], isLoading: isLoadingNumeroParcelas } = useQuery({
    queryKey: ["/api/referencias/numero-parcelas"],
    retry: 1
  });
  
  const { data: advogados = [], isLoading: isLoadingAdvogados } = useQuery({
    queryKey: ["/api/referencias/advogados"],
    retry: 1
  });

  // Buscar dados do processo em modo de edição
  const { data: processoData, isLoading: isLoadingProcesso } = useQuery({
    queryKey: ["/api/processos", params.id],
    enabled: isEditMode,
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/processos/${params.id}`);
      return await res.json();
    },
  });

  const form = useForm<ProcessoFormValues>({
    resolver: zodResolver(processoFormSchema),
    defaultValues: {
      tipo_processo: "Processo",
      cliente_tipo: "PF",
      cliente_id: undefined,
      advogado_responsavel_id: null,
      vara_tribunal: "",
      comarca: "",
      grupo_acao_id: null,
      especie_id: null,
      especie_detalhada_id: null,
      escritorio_id: null,
      destino_id: null,
      tipo_acao_id: null,
      fase_id: null,
      etapa_id: null,
      numero_cnj: "",
      numero_protocolo: "",
      processo_originario: "",
      data_requerimento: "",
      documentos: "",
      valor_causa: null,
      valor_honorarios: null,
      percentual_exito: null,
      valor_total_causa: null,
      tipo_pagamento_id: null,
      forma_pagamento_id: null,
      opcao_pagamento_id: null,
      numero_parcelas_id: null,
      partes_envolvidas: "",
      anotacoes: "",
      data_vencimento_parcela_1: "",
      data_pagamento_parcela_1: "",
      valor_parcela_1: null,
    },
  });

  // Preencher o formulário com dados do processo em caso de edição
  useEffect(() => {
    if (isEditMode && processoData) {
      form.reset({
        ...processoData,
        data_requerimento: processoData.data_requerimento 
          ? new Date(processoData.data_requerimento).toISOString().split('T')[0]
          : "",
        data_vencimento_parcela_1: processoData.data_vencimento_parcela_1
          ? new Date(processoData.data_vencimento_parcela_1).toISOString().split('T')[0]
          : "",
        data_pagamento_parcela_1: processoData.data_pagamento_parcela_1
          ? new Date(processoData.data_pagamento_parcela_1).toISOString().split('T')[0]
          : "",
      });
    }
  }, [processoData, isEditMode, form]);

  // Mutation para criar novo processo
  const createProcessoMutation = useMutation({
    mutationFn: async (data: ProcessoFormValues) => {
      const res = await apiRequest("POST", "/api/processos", data);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Erro ao criar processo");
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Processo criado com sucesso!",
        description: "O processo foi cadastrado no sistema.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/processos"] });
      navigate("/processos");
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar processo",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Mutation para atualizar processo existente
  const updateProcessoMutation = useMutation({
    mutationFn: async (data: ProcessoFormValues) => {
      const res = await apiRequest("PATCH", `/api/processos/${params.id}`, data);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Erro ao atualizar processo");
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Processo atualizado com sucesso!",
        description: "As alterações foram salvas.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/processos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/processos", params.id] });
      navigate("/processos");
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar processo",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: ProcessoFormValues) => {
    if (isEditMode) {
      updateProcessoMutation.mutate(values);
    } else {
      createProcessoMutation.mutate(values);
    }
  };

  // Estado para controlar a visibilidade de campos com base no tipo de processo
  const clienteTipo = form.watch("cliente_tipo");
  const tipoProcesso = form.watch("tipo_processo");
  
  // Dados fixos para todos os selects
  // Como estamos tendo problemas com as tabelas do banco de dados,
  // vamos definir esses valores diretamente no código
  
  // Escritórios
  const escritoriosFixos = [
    { id: 4, nome: "Escritório Matriz" },
    { id: 5, nome: "Escritório Filial" },
    { id: 6, nome: "Outro" }
  ];
  
  // Destinos
  const destinosFixos = [
    { id: 3, nome: "Conta bancária Pessoa Física" },
    { id: 4, nome: "Conta bancária Pessoa Jurídica" }
  ];
  
  // Tipos de Ação
  const tiposAcaoFixos = [
    { id: 10, nome: "Negociação" },
    { id: 11, nome: "Fechado" },
    { id: 12, nome: "Não Fechado" },
    { id: 13, nome: "Administrativo" },
    { id: 14, nome: "ExtraJudicial" },
    { id: 15, nome: "Judicial" },
    { id: 16, nome: "Recursal" },
    { id: 17, nome: "Execução/Cobrança" },
    { id: 18, nome: "Arquivamento" }
  ];
  
  // Fases
  const fasesFixas = [
    { id: 8, nome: "Fase Postulatória (Inicial)" },
    { id: 9, nome: "Fase de Contestação" },
    { id: 10, nome: "Fase Instrutória" },
    { id: 11, nome: "Fase Decisória" },
    { id: 12, nome: "Fase Recursal" },
    { id: 13, nome: "Cumprimento da Sentença" },
    { id: 14, nome: "Arquivamento" }
  ];
  
  // Tipos de Pagamento
  const tiposPagamentoFixos = [
    { id: 12, nome: "Pagamento à Vista em Dinheiro" },
    { id: 13, nome: "Pagamento à Vista em Depósito/Transferência" },
    { id: 14, nome: "Pagamento à Vista em Cartão" },
    { id: 15, nome: "Pagamento à Vista em PIX" },
    { id: 16, nome: "Pagamento Parcelado em Dinheiro" },
    { id: 17, nome: "Pagamento Parcelado em Depósito/Transferência" },
    { id: 18, nome: "Pagamento Parcelado em Cartão" },
    { id: 19, nome: "Pagamento Parcelado em PIX" },
    { id: 20, nome: "Pagamento Parcelado em Dinheiro e Depósito/Transferência" },
    { id: 21, nome: "Pagamento Parcelado em Dinheiro e Cartão" },
    { id: 22, nome: "Pagamento Parcelado em Dinheiro e PIX" }
  ];
  
  // Formas de Pagamento
  const formasPagamentoFixas = [
    { id: 9, nome: "Dinheiro" },
    { id: 10, nome: "Depósito/Transferência" },
    { id: 11, nome: "Cartão de Crédito" },
    { id: 12, nome: "Cartão de Débito" },
    { id: 13, nome: "PIX" },
    { id: 14, nome: "Cheque" },
    { id: 15, nome: "Boleto Bancário" },
    { id: 16, nome: "TED/DOC" }
  ];
  
  // Opções Bancárias
  const opcoesBancariasFixas = [
    { id: 1, nome: "Conta 1: Banco Bradesco | Conta Pessoa Física | Conta Corrente e Poupança | Agência: 0586 | Conta: 100350-0" },
    { id: 2, nome: "Conta 2 : Banco Bradesco  | Conta Pessoa Jurídica | Conta Corrente | Agência: 0586 | Conta: 87.763-8" },
    { id: 3, nome: "Conta 3: Cooperativa Sicredi  | Conta Pessoa Jurídica | Conta Corrente | Agência: 2206 | Conta: 25.488-6" },
    { id: 4, nome: "Conta 4: Banco Caixa Econômica Federal | Conta Pessoa Física | Conta corrente | Operação: 3701  | Agência: 0914 | Conta: 593509975-2" },
    { id: 5, nome: "Conta 5: Banco do Brasil | Conta Pessoa Física | Conta corrente | Agência: 0981 | Conta: 101.521-4" }
  ];
  
  // Etapas
  const etapasFixas = [
    { id: 50, nome: "Petição Inicial" },
    { id: 51, nome: "Distribuição" },
    { id: 52, nome: "Autuação" },
    { id: 53, nome: "Publicação no Diário da Justiça" },
    { id: 54, nome: "Citação do Réu" },
    { id: 55, nome: "Intimação das Partes" },
    { id: 56, nome: "Contestação" },
    { id: 57, nome: "Réplica" },
    { id: 58, nome: "Agravo de Instrumento" },
    { id: 59, nome: "Impugnação" },
    { id: 60, nome: "Reconvenção" },
    { id: 61, nome: "Produção de Provas" },
    { id: 62, nome: "Provas Apresentadas" },
    { id: 63, nome: "Diligência" },
    { id: 64, nome: "Perícia" },
    { id: 65, nome: "Audiências" },
    { id: 66, nome: "Oitiva de Testemunhas" },
    { id: 67, nome: "Inspeção Judicial" },
    { id: 68, nome: "Despacho" },
    { id: 69, nome: "Decisão Liminar" },
    { id: 70, nome: "Sentença" },
    { id: 71, nome: "Cumprimento de Sentença" },
    { id: 72, nome: "Homologação de Acordo" },
    { id: 73, nome: "Arquivamento Provisório" },
    { id: 74, nome: "Apelação" },
    { id: 75, nome: "Agravo Retido" },
    { id: 76, nome: "Recurso Especial" },
    { id: 77, nome: "Recurso Extraordinário" },
    { id: 78, nome: "Embargos de Declaração" },
    { id: 79, nome: "Penhora de Bens" },
    { id: 80, nome: "Arresto" },
    { id: 81, nome: "Avaliação de Bens" },
    { id: 82, nome: "Remição" },
    { id: 83, nome: "Trânsito em Julgado" },
    { id: 84, nome: "Baixa Definitiva" },
    { id: 85, nome: "Arquivamento" },
    { id: 86, nome: "Certidão de Julgamento" },
    { id: 87, nome: "Concessão de Benefício (Previdenciário)" },
    { id: 88, nome: "Revisão de Benefício (Previdenciário)" },
    { id: 89, nome: "Restabelecimento de Benefício (Previdenciário)" },
    { id: 90, nome: "Reclamação Trabalhista" },
    { id: 91, nome: "Recurso Ordinário para o TST" },
    { id: 92, nome: "Prisão Preventiva (Criminal)" },
    { id: 93, nome: "Relaxamento de Prisão (Criminal)" },
    { id: 94, nome: "Suspensão Condicional do Processo (Criminal)" },
    { id: 95, nome: "Juntada de Documentos" },
    { id: 96, nome: "Certidão de Intimação" },
    { id: 97, nome: "Expedição de Alvará" },
    { id: 98, nome: "Emissão de Mandado" }
  ];
  
  // Grupos de Ação
  const gruposAcaoFixos = [
    { id: 5, nome: "Espécie Direito Privado" },
    { id: 6, nome: "Espécie Direito Público" },
    { id: 7, nome: "Espécie Direito Criminal" },
    { id: 8, nome: "Espécie Direito Trabalhista" }
  ];
  
  // Espécies de Direito Privado
  const especiesDireitoPrivado = [
    { id: 1, nome: "Direito Civil", grupo_acao_id: 5 },
    { id: 2, nome: "Direito do Consumidor", grupo_acao_id: 5 },
    { id: 3, nome: "Direito Empresarial", grupo_acao_id: 5 },
    { id: 4, nome: "Direito Contratual", grupo_acao_id: 5 },
    { id: 5, nome: "Direito Imobiliário", grupo_acao_id: 5 },
    { id: 6, nome: "Direito de Família", grupo_acao_id: 5 },
    { id: 7, nome: "Direito Sucessório", grupo_acao_id: 5 },
    { id: 18, nome: "Direito Eleitoral", grupo_acao_id: 5 }
  ];
  
  // Espécies de Direito Público
  const especiesDireitoPublico = [
    { id: 8, nome: "Direito Administrativo", grupo_acao_id: 6 },
    { id: 9, nome: "Direito Tributário", grupo_acao_id: 6 },
    { id: 10, nome: "Direito Previdenciário", grupo_acao_id: 6 },
    { id: 11, nome: "Direito Ambiental", grupo_acao_id: 6 }
  ];
  
  // Espécies de Direito Criminal
  const especiesDireitoCriminal = [
    { id: 12, nome: "Direito Penal", grupo_acao_id: 7 },
    { id: 13, nome: "Direito Processual Penal", grupo_acao_id: 7 },
    { id: 14, nome: "Execução Penal", grupo_acao_id: 7 }
  ];
  
  // Espécies de Direito Trabalhista
  const especiesDireitoTrabalhista = [
    { id: 15, nome: "Reclamação Trabalhista", grupo_acao_id: 8 },
    { id: 16, nome: "Acordo Coletivo", grupo_acao_id: 8 },
    { id: 17, nome: "Consultoria Trabalhista", grupo_acao_id: 8 }
  ];
  
  // Observe grupo de ação para filtrar espécies
  const grupoAcaoId = form.watch("grupo_acao_id");
  const especieId = form.watch("especie_id");
  
  // Consulta dinâmica para obter espécies detalhadas com base na espécie selecionada
  const { data: especiesDetalhadasPorEspecie = [], isLoading: isLoadingEspeciesDetalhadasPorEspecie } = useQuery({
    queryKey: ["/api/referencias/especies-detalhadas", especieId],
    queryFn: async () => {
      if (!especieId) return [];
      const res = await apiRequest("GET", `/api/referencias/especies-detalhadas/${especieId}`);
      return await res.json();
    },
    enabled: !!especieId,
    retry: 1
  });
  
  // Função para obter espécies com base no grupo de ação selecionado
  const getEspeciesPorGrupo = () => {
    if (!grupoAcaoId) return [];
    
    switch (Number(grupoAcaoId)) {
      case 5:
        return especiesDireitoPrivado;
      case 6:
        return especiesDireitoPublico;
      case 7:
        return especiesDireitoCriminal;
      case 8:
        return especiesDireitoTrabalhista;
      default:
        return [];
    }
  };
  
  // Lista de espécies filtradas com base no grupo selecionado
  const especiesPorGrupo = getEspeciesPorGrupo();

  // Carregar ou resetar  
  const isLoading = 
    isLoadingClientesPF || 
    isLoadingClientesPJ || 
    isLoadingGruposAcao || 
    isLoadingEspecies || 
    isLoadingEspeciesDetalhadas ||
    isLoadingEscritorios || 
    isLoadingDestinos || 
    isLoadingTiposAcao || 
    isLoadingFases || 
    isLoadingEtapas || 
    isLoadingTiposPagamento || 
    isLoadingFormasPagamento || 
    isLoadingOpcoesPagamento ||
    isLoadingNumeroParcelas ||
    isLoadingAdvogados ||
    (isEditMode && isLoadingProcesso);
    
  const isPending = createProcessoMutation.isPending || updateProcessoMutation.isPending;

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                <Briefcase className="h-6 w-6 text-accent" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-sans font-bold">
                  {isEditMode ? "Editar Processo" : "Novo Processo"}
                </h1>
                <p className="text-muted-foreground">
                  {isEditMode 
                    ? "Atualize as informações do processo" 
                    : "Preencha os dados para cadastrar um novo processo"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                className="flex items-center gap-2" 
                asChild
              >
                <Link href="/processos">
                  <ArrowLeft className="h-4 w-4" />
                  <span>Voltar</span>
                </Link>
              </Button>
              <Button 
                type="submit"
                form="processo-form"
                className="flex items-center gap-2 bg-accent hover:bg-accent/90"
                disabled={isPending}
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>Salvar</span>
              </Button>
            </div>
          </div>
          
          <div className="mt-6 border-t pt-4">
            <div className="flex justify-between">
              <Badge variant="outline" className="text-xs px-3 py-1 bg-primary/5 border-primary/20">
                <Clock className="h-3 w-3 mr-1" /> {isEditMode ? "Editando" : "Novo"}
              </Badge>
              {isEditMode && (
                <Badge variant="outline" className="text-xs px-3 py-1 bg-blue-500/5 border-blue-500/20 text-blue-500">
                  ID: {params.id}
                </Badge>
              )}
            </div>
          </div>
        </header>
        
        <Form {...form}>
          <form id="processo-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 p-1 bg-muted/30">
                <TabsTrigger value="dados-principais" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <User className="h-4 w-4" />
                  <span>Dados Principais</span>
                </TabsTrigger>
                <TabsTrigger value="detalhes-processuais" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <Gavel className="h-4 w-4" />
                  <span>Detalhes Processuais</span>
                </TabsTrigger>
                <TabsTrigger value="valores-pagamentos" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <DollarSign className="h-4 w-4" />
                  <span>Valores e Pagamentos</span>
                </TabsTrigger>
                <TabsTrigger value="anotacoes" className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <FileText className="h-4 w-4" />
                  <span>Anotações</span>
                </TabsTrigger>
              </TabsList>
              
              {/* Tab 1: Dados Principais */}
              <TabsContent value="dados-principais">
                <Card className="border-t-0 rounded-tl-none">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <User className="h-5 w-5 text-accent" />
                      Informações Básicas
                    </CardTitle>
                    <CardDescription>
                      Selecione o cliente e as informações principais do processo
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-6 pt-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="tipo_processo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tipo de Processo</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione o tipo de processo" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Processo">Processo Regular</SelectItem>
                                <SelectItem value="Processo_Êxito">Processo Êxito</SelectItem>
                                <SelectItem value="Processo_Híbrido">Processo Híbrido</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="cliente_tipo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tipo de Cliente</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione o tipo de cliente" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="PF">Pessoa Física</SelectItem>
                                <SelectItem value="PJ">Pessoa Jurídica</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="cliente_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cliente</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value?.toString()}
                            value={field.value?.toString()}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o cliente" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {clienteTipo === "PF" ? (
                                Array.isArray(clientesPF) ? clientesPF.map((cliente: any) => (
                                  <SelectItem key={cliente.id} value={cliente.id.toString()}>
                                    {cliente.nome_completo} - CPF: {cliente.cpf}
                                  </SelectItem>
                                )) : null
                              ) : (
                                Array.isArray(clientesPJ) ? clientesPJ.map((cliente: any) => (
                                  <SelectItem key={cliente.id} value={cliente.id.toString()}>
                                    {cliente.razao_social} - CNPJ: {cliente.cnpj}
                                  </SelectItem>
                                )) : null
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="advogado_responsavel_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Advogado Responsável</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value?.toString()}
                            value={field.value?.toString()}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o advogado responsável" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Array.isArray(advogados) ? advogados.map((advogado: any) => (
                                <SelectItem key={advogado.id} value={advogado.id.toString()}>
                                  {advogado.nome_completo}
                                </SelectItem>
                              )) : null}
                            </SelectContent>
                          </Select>
                          <FormDescription className="flex items-center text-xs mt-1">
                            <Info className="h-3 w-3 mr-1 text-muted-foreground" />
                            Selecione o advogado que ficará responsável pelo caso
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="vara_tribunal"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vara/Tribunal</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Ex: 3ª Vara Cível"
                                {...field}
                                value={field.value || ""}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="comarca"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Comarca</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Ex: São Paulo"
                                {...field}
                                value={field.value || ""}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="grupo_acao_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Grupo de Ação</FormLabel>
                            <Select
                              onValueChange={(value) => {
                                field.onChange(value);
                                // Ao mudar grupo, limpar espécie para evitar inconsistências
                                form.setValue("especie_id", undefined);
                              }}
                              defaultValue={field.value?.toString()}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger className="bg-background">
                                  <SelectValue placeholder="Selecione o grupo" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {gruposAcaoFixos.map((grupo) => (
                                  <SelectItem key={grupo.id} value={grupo.id.toString()}>
                                    {grupo.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormDescription className="flex items-center text-xs mt-1">
                              <Info className="h-3 w-3 mr-1 text-muted-foreground" />
                              Escolha uma das Opções do Direito para definir as opções de espécie
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="especie_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Espécie</FormLabel>
                            <Select
                              onValueChange={(value) => {
                                field.onChange(value);
                                // Ao mudar espécie, limpar espécie detalhada para evitar inconsistências
                                form.setValue("especie_detalhada_id", null);
                              }}
                              defaultValue={field.value?.toString()}
                              value={field.value?.toString()}
                              disabled={!grupoAcaoId}
                            >
                              <FormControl>
                                <SelectTrigger className={!grupoAcaoId ? "bg-muted/50" : "bg-background"}>
                                  <SelectValue placeholder={
                                    !grupoAcaoId 
                                      ? "Selecione um grupo primeiro" 
                                      : "Selecione a espécie"
                                  } />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {especiesPorGrupo.map((especie) => (
                                  <SelectItem key={especie.id} value={especie.id.toString()}>
                                    {especie.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormDescription className="flex items-center text-xs mt-1">
                              <Info className="h-3 w-3 mr-1 text-muted-foreground" />
                              {Number(grupoAcaoId) === 5 
                                ? "Opções do Direito Privado: Cível, Criminal, Família, etc." 
                                : Number(grupoAcaoId) === 6 
                                ? "Opções do Direito Previdenciário: Aposentadorias, Benefícios, etc."
                                : "Opções serão mostradas após selecionar o Grupo de Ação"}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="especie_detalhada_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Espécie Detalhada</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value?.toString()}
                              value={field.value?.toString()}
                              disabled={!especieId}
                            >
                              <FormControl>
                                <SelectTrigger className={!especieId ? "bg-muted/50" : "bg-background"}>
                                  <SelectValue placeholder={
                                    !especieId 
                                      ? "Selecione uma espécie primeiro" 
                                      : "Selecione a espécie detalhada"
                                  } />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {especiesDetalhadasPorEspecie.map((especieDetalhada: any) => (
                                  <SelectItem key={especieDetalhada.id} value={especieDetalhada.id.toString()}>
                                    {especieDetalhada.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormDescription className="flex items-center text-xs mt-1">
                              <Info className="h-3 w-3 mr-1 text-muted-foreground" />
                              Selecione uma subcategoria específica para a espécie escolhida
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="escritorio_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Escritório</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value?.toString()}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione o escritório" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {escritoriosFixos.map((escritorio) => (
                                  <SelectItem key={escritorio.id} value={escritorio.id.toString()}>
                                    {escritorio.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="destino_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Destino</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value?.toString()}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione o destino" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {destinosFixos.map((destino) => (
                                  <SelectItem key={destino.id} value={destino.id.toString()}>
                                    {destino.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="partes_envolvidas"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Partes Envolvidas</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Descreva as partes envolvidas no processo"
                              className="min-h-[100px]"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Tab 2: Detalhes Processuais */}
              <TabsContent value="detalhes-processuais">
                <Card className="border-t-0 rounded-tl-none">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Gavel className="h-5 w-5 text-accent" />
                      Detalhes do Processo
                    </CardTitle>
                    <CardDescription>
                      Informações sobre o andamento e documentação do processo
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-6 pt-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="tipo_acao_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tipo de Ação</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value?.toString()}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione o tipo de ação" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {tiposAcaoFixos.map((tipo) => (
                                  <SelectItem key={tipo.id} value={tipo.id.toString()}>
                                    {tipo.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="fase_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Fase</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value?.toString()}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione a fase" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {fasesFixas.map((fase) => (
                                  <SelectItem key={fase.id} value={fase.id.toString()}>
                                    {fase.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="etapa_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Etapa</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value?.toString()}
                            value={field.value?.toString()}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione a etapa" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {etapasFixas.map((etapa) => (
                                <SelectItem key={etapa.id} value={etapa.id.toString()}>
                                  {etapa.nome}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="numero_cnj"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Número CNJ</FormLabel>
                            <FormControl>
                              <Input placeholder="0000000-00.0000.0.00.0000" {...field} value={field.value || ""} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="numero_protocolo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Número de Protocolo</FormLabel>
                            <FormControl>
                              <Input placeholder="Digite o número de protocolo" {...field} value={field.value || ""} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="processo_originario"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Processo Originário</FormLabel>
                            <FormControl>
                              <Input placeholder="Digite o número do processo originário" {...field} value={field.value || ""} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="data_requerimento"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Data de Requerimento</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} value={field.value || ""} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="documentos"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Documentos (URLs)</FormLabel>
                            <FormControl>
                              <Input placeholder="URLs separadas por vírgula" {...field} value={field.value || ""} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Tab 3: Valores e Pagamentos */}
              <TabsContent value="valores-pagamentos">
                <Card className="border-t-0 rounded-tl-none">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-accent" />
                      Valores e Pagamentos
                    </CardTitle>
                    <CardDescription>
                      Informações financeiras e condições de pagamento
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-6 pt-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="valor_causa"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Valor da Causa (R$)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="0,00"
                                step="0.01"
                                {...field}
                                value={field.value === null ? "" : field.value}
                                onChange={(e) => {
                                  const value = e.target.value === "" ? null : Number(e.target.value);
                                  field.onChange(value);
                                  
                                  // Atualizar valor total automaticamente
                                  const valorCausa = value || 0;
                                  const valorHonorarios = form.getValues("valor_honorarios") || 0;
                                  const percentualExito = form.getValues("percentual_exito") || 0;
                                  
                                  // Calcular o valor do percentual
                                  const valorPercentual = (percentualExito / 100) * valorCausa;
                                  
                                  // Atualizar o campo de valor total
                                  const valorTotal = valorCausa + valorHonorarios + valorPercentual;
                                  form.setValue("valor_total_causa", valorTotal);
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="valor_honorarios"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Valor dos Honorários (R$)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="0,00"
                                step="0.01"
                                {...field}
                                value={field.value === null ? "" : field.value}
                                onChange={(e) => {
                                  const value = e.target.value === "" ? null : Number(e.target.value);
                                  field.onChange(value);
                                  
                                  // Atualizar valor total automaticamente
                                  const valorHonorarios = value || 0;
                                  const valorCausa = form.getValues("valor_causa") || 0;
                                  const percentualExito = form.getValues("percentual_exito") || 0;
                                  
                                  // Calcular o valor do percentual
                                  const valorPercentual = (percentualExito / 100) * valorCausa;
                                  
                                  // Atualizar o campo de valor total
                                  const valorTotal = valorCausa + valorHonorarios + valorPercentual;
                                  form.setValue("valor_total_causa", valorTotal);
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="percentual_exito"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Percentual de honorários no Êxito (%)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="0,00"
                              step="0.01"
                              {...field}
                              value={field.value === null ? "" : field.value}
                              onChange={(e) => {
                                const value = e.target.value === "" ? null : Number(e.target.value);
                                field.onChange(value);
                                
                                // Atualizar valor total automaticamente
                                const valorCausa = form.getValues("valor_causa") || 0;
                                const valorHonorarios = form.getValues("valor_honorarios") || 0;
                                const percentualExito = value || 0;
                                
                                // Calcular o valor total: Valor Causa + Honorários + Percentual de Êxito
                                const valorPercentual = (percentualExito / 100) * valorCausa;
                                const valorTotal = valorCausa + valorHonorarios + valorPercentual;
                                
                                // Atualizar o campo de valor total
                                form.setValue("valor_total_causa", valorTotal);
                              }}
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Percentual aplicado sobre o valor da causa
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="valor_total_causa"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Valor Total da Causa (R$)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="0,00"
                              step="0.01"
                              {...field}
                              value={field.value === null ? "" : field.value}
                              readOnly
                              className="bg-muted/50"
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Calculado automaticamente com base no valor da causa, honorários e percentual
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="tipo_pagamento_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tipo de Pagamento</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value?.toString()}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {tiposPagamentoFixos.map((tipo) => (
                                  <SelectItem key={tipo.id} value={tipo.id.toString()}>
                                    {tipo.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="forma_pagamento_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Forma de Pagamento</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value?.toString()}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {formasPagamentoFixas.map((forma) => (
                                  <SelectItem key={forma.id} value={forma.id.toString()}>
                                    {forma.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="opcao_pagamento_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Opção Bancária</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value?.toString()}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {opcoesBancariasFixas.map((opcao) => (
                                  <SelectItem key={opcao.id} value={opcao.id.toString()}>
                                    {opcao.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="numero_parcelas_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Opções de Pagamento</FormLabel>
                            <Select
                              onValueChange={(value) => {
                                field.onChange(value);
                                // Calcular valor da parcela quando usuário seleciona número de parcelas
                                const valorTotalCausa = form.getValues("valor_total_causa");
                                const parcelaId = Number(value);
                                
                                if (valorTotalCausa && Array.isArray(numeroParcelas)) {
                                  const parcelaSelected = numeroParcelas.find((p: any) => p.id === parcelaId);
                                  
                                  if (parcelaSelected && parcelaSelected.numero) {
                                    console.log('Calculando valor da parcela:', valorTotalCausa, '/', parcelaSelected.numero);
                                    const valorParcela = Number(valorTotalCausa) / Number(parcelaSelected.numero);
                                    form.setValue("valor_parcela_1", valorParcela);
                                  }
                                }
                              }}
                              defaultValue={field.value?.toString()}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione o número de parcelas" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {Array.isArray(numeroParcelas) && numeroParcelas.map((parcela: any) => (
                                  <SelectItem key={parcela.id} value={parcela.id.toString()}>
                                    {parcela.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="data_vencimento_parcela_1"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Data de Vencimento (1ª Parcela)</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} value={field.value || ""} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="data_pagamento_parcela_1"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Data de Pagamento (1ª Parcela)</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} value={field.value || ""} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="valor_parcela_1"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Valor da Parcela</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                placeholder="0,00"
                                {...field}
                                value={field.value || ""}
                                onChange={(e) => {
                                  const value = e.target.value === "" ? null : parseFloat(e.target.value);
                                  field.onChange(value);
                                }}
                              />
                            </FormControl>
                            {field.value && (
                              <div className="text-xs text-muted-foreground mt-1">
                                Valor formatado: {formatCurrency(Number(field.value))}
                              </div>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Tab 4: Anotações */}
              <TabsContent value="anotacoes">
                <Card className="border-t-0 rounded-tl-none">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <FileText className="h-5 w-5 text-accent" />
                      Anotações e Observações
                    </CardTitle>
                    <CardDescription>
                      Registre informações adicionais relevantes para o processo
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <div className="bg-accent/5 p-4 rounded-md mb-4">
                      <div className="flex items-start gap-3">
                        <Info className="h-5 w-5 text-accent mt-0.5" />
                        <div>
                          <h4 className="font-medium text-sm">Dica para anotações</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            Registre informações importantes como detalhes de audiências, 
                            compromissos, acordos verbais, ou outros pontos relevantes que
                            não se encaixam nos campos padrão do formulário.
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="anotacoes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Anotações Gerais</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Adicione anotações relevantes sobre o processo"
                              className="min-h-[250px] resize-y"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                  <CardFooter className="flex justify-between border-t pt-6 pb-4">
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2" 
                      asChild
                    >
                      <Link href="/processos">
                        <ArrowLeft className="h-4 w-4" />
                        <span>Voltar</span>
                      </Link>
                    </Button>
                    <Button 
                      type="submit"
                      form="processo-form"
                      className="flex items-center gap-2 bg-accent hover:bg-accent/90"
                      disabled={isPending}
                    >
                      {isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      <span>{isEditMode ? "Atualizar Processo" : "Criar Processo"}</span>
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
          </form>
        </Form>
      </main>
    </div>
  );
}