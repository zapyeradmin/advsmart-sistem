import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getQueryFn } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { Sidebar } from "@/components/ui/sidebar";
import { useLocation, useSearch } from 'wouter';

// Componentes
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Loader2, Search, Calendar, FileText, Clock } from 'lucide-react';
import { AndamentoForm } from '@/components/andamento-processo/andamento-form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

// Interfaces
interface Processo {
  id: number;
  numero_processo: string;
  tipo_processo: string;
  cliente_tipo: string;
  cliente_id: number;
  cliente_nome: string;
  data_entrada?: string;
  data_requerimento?: string;
  numero_cnj: string;
  vara_tribunal: string;
  comarca: string;
  uf: string;
  valor_causa: string;
  objeto_acao: string;
  status: string;
  advogado_responsavel: string;
  fase_id: number | null;
}

interface Andamento {
  id: number;
  processo_id: number;
  data: string;
  tipo_andamento_id: number | null;
  descricao: string;
  etapa_id: number | null;
  data_prazo: string | null;
  responsavel: string | null;
  status: string;
  arquivos: string | null;
  observacoes: string | null;
  criado_por: number | null;
  criado_em: string;
  atualizado_em: string | null;
}

interface TipoAndamento {
  id: number;
  nome: string;
}

interface Etapa {
  id: number;
  nome: string;
}

export default function GestaoProcessos() {
  const { toast } = useToast();
  const [selectedProcesso, setSelectedProcesso] = useState<Processo | null>(null);
  const [showAndamentoForm, setShowAndamentoForm] = useState(false);
  const [selectedAndamento, setSelectedAndamento] = useState<Andamento | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState('');
  const [, setLocation] = useLocation();
  const search = useSearch();
  
  // Buscar a lista de processos
  const {
    data: processos = [],
    isLoading: processosLoading,
    error: processosError
  } = useQuery<Processo[]>({
    queryKey: ['/api/processos'],
    queryFn: getQueryFn({ on401: "throw" }),
  });
  
  // Estado para os parâmetros iniciais de andamento
  const [initialAndamentoParams, setInitialAndamentoParams] = useState<{
    tipoAndamentoId?: string;
    descricao?: string;
  }>({});
  
  // Buscar a lista de tipos de andamento
  const {
    data: tiposAndamento = [],
    isLoading: tiposLoading
  } = useQuery<TipoAndamento[]>({
    queryKey: ['/api/andamentos/tipos'],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Buscar etapas
  const {
    data: etapas = [],
    isLoading: etapasLoading
  } = useQuery<Etapa[]>({
    queryKey: ['/api/referencias/etapas'],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Buscar andamentos do processo selecionado
  const {
    data: todosAndamentos = [],
    isLoading: andamentosLoading,
    refetch: refetchAndamentos
  } = useQuery<Andamento[]>({
    queryKey: [`/api/processos/${selectedProcesso?.id}/andamentos`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!selectedProcesso?.id,
  });
  
  // Filtrar andamentos para remover registros relacionados a pagamentos
  const andamentos = useMemo(() => {
    return todosAndamentos.filter(andamento => {
      const descricaoLowerCase = andamento.descricao.toLowerCase();
      return !(
        descricaoLowerCase.includes('pagamento') ||
        descricaoLowerCase.includes('parcela') ||
        descricaoLowerCase.includes('pago') ||
        descricaoLowerCase.includes('pagou') ||
        descricaoLowerCase.includes('fatura') ||
        descricaoLowerCase.includes('cobrança') ||
        descricaoLowerCase.includes('recibo') ||
        descricaoLowerCase.includes('recebido')
      );
    });
  }, [todosAndamentos]);
  
  // Processar parâmetros da URL
  useEffect(() => {
    // Verificar se foi redirecionado da página de detalhes do processo com ID
    const params = new URLSearchParams(search);
    const processoId = params.get('processo_id');
    const acao = params.get('acao');
    const tipoAndamentoId = params.get('tipo_andamento_id') || undefined;
    const descricao = params.get('descricao') || undefined;
    const andamentoCriado = params.get('andamento_criado');
    
    if (processoId && processos.length > 0) {
      const processo = processos.find(p => p.id === parseInt(processoId));
      if (processo) {
        setSelectedProcesso(processo);
        
        // Se a ação for adicionar andamento, abrir o formulário automaticamente
        if (acao === 'novo_andamento') {
          setSelectedAndamento(undefined);
          setInitialAndamentoParams({
            tipoAndamentoId,
            descricao
          });
          setShowAndamentoForm(true);
        }
        
        // Se um andamento foi recém-criado, mostrar mensagem de sucesso
        if (andamentoCriado) {
          toast({
            title: "Andamento já criado",
            description: "Um novo andamento foi criado automaticamente para este processo.",
          });
          
          // Garantir que os andamentos sejam atualizados
          if (refetchAndamentos) {
            setTimeout(() => {
              refetchAndamentos();
            }, 500);
          }
        }
      }
    }
  }, [search, processos, toast, refetchAndamentos]);

  // Processos filtrados (calculado ao invés de estado)
  const filteredProcessos = useMemo(() => {
    if (!searchTerm.trim()) {
      return processos;
    }
    
    const lowerCaseSearch = searchTerm.toLowerCase();
    return processos.filter(processo => {
      return (
        processo.numero_processo?.toLowerCase().includes(lowerCaseSearch) ||
        processo.numero_cnj?.toLowerCase().includes(lowerCaseSearch) ||
        processo.cliente_nome?.toLowerCase().includes(lowerCaseSearch) ||
        processo.vara_tribunal?.toLowerCase().includes(lowerCaseSearch) ||
        processo.comarca?.toLowerCase().includes(lowerCaseSearch) ||
        processo.objeto_acao?.toLowerCase().includes(lowerCaseSearch)
      );
    });
  }, [searchTerm, processos]);

  // Formatar o tipo de andamento
  const getTipoAndamento = (tipoId: number | null) => {
    if (!tipoId) return "Não especificado";
    const tipo = tiposAndamento.find(t => t.id === tipoId);
    return tipo ? tipo.nome : "Desconhecido";
  };

  // Formatar a etapa
  const getEtapa = (etapaId: number | null) => {
    if (!etapaId) return "Não especificada";
    const etapa = etapas.find(e => e.id === etapaId);
    return etapa ? etapa.nome : "Desconhecida";
  };

  // Função para obter a cor do status
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pendente':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'concluído':
      case 'concluido':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'atrasado':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'em andamento':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  // Handler para selecionar processo
  const handleSelectProcesso = (processo: Processo) => {
    setSelectedProcesso(processo);
    setSelectedAndamento(undefined);
  };

  // Handler para editar andamento
  const handleEditAndamento = (andamento: Andamento) => {
    setSelectedAndamento(andamento);
    setShowAndamentoForm(true);
  };

  // Handler para adicionar novo andamento
  const handleAddAndamento = () => {
    setSelectedAndamento(undefined);
    setShowAndamentoForm(true);
  };

  if (processosLoading) {
    return (
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col items-center justify-center min-h-screen">
            <Loader2 className="h-8 w-8 animate-spin mb-4" />
            <p className="text-lg text-muted-foreground">Carregando informações dos processos...</p>
          </div>
        </div>
      </div>
    );
  }

  if (processosError) {
    return (
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col items-center justify-center min-h-screen text-red-500">
            <p className="text-lg font-semibold">Erro ao carregar processos</p>
            <p>{(processosError as Error).message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-y-auto">
        <main className="container mx-auto py-6 px-4 md:px-6">
          <h1 className="text-3xl font-bold mb-6">Gestão de Processos</h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Lista de processos */}
            <Card className="lg:col-span-1">
              <CardHeader className="pb-3">
                <CardTitle className="text-xl flex items-center">
                  <FileText className="mr-2 h-5 w-5 text-indigo-500" />
                  Processos
                </CardTitle>
                <CardDescription>
                  Selecione um processo para gerenciar andamentos
                </CardDescription>

                <div className="relative mt-2">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar processo..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </CardHeader>

              <CardContent className="p-0">
                <div className="max-h-[600px] overflow-y-auto">
                  {filteredProcessos.length === 0 ? (
                    <div className="py-8 text-center text-muted-foreground">
                      Nenhum processo encontrado
                    </div>
                  ) : (
                    <div className="space-y-1 p-2">
                      {filteredProcessos.map((processo) => (
                        <div
                          key={processo.id}
                          className={`flex flex-col p-3 rounded-md cursor-pointer transition-colors hover:bg-muted ${
                            selectedProcesso?.id === processo.id ? 'bg-muted' : ''
                          }`}
                          onClick={() => handleSelectProcesso(processo)}
                        >
                          <div className="flex justify-between items-start">
                            <div className="font-medium truncate max-w-[80%]">
                              {processo.numero_cnj || processo.numero_processo}
                            </div>
                            <Badge
                              variant="outline"
                              className="text-xs"
                            >
                              {processo.tipo_processo}
                            </Badge>
                          </div>
                          
                          <div className="text-sm text-muted-foreground mt-1 truncate">
                            {processo.cliente_nome}
                          </div>
                          
                          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span>
                              {processo.data_requerimento ? 
                                formatDate(new Date(processo.data_requerimento)) : 
                                <em className="text-red-400">Data inválida</em>
                              }
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Detalhes e andamentos do processo */}
            <Card className="lg:col-span-2">
              {!selectedProcesso ? (
                <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
                  <FileText className="h-16 w-16 mb-4 text-muted-foreground/50" />
                  <p className="text-lg">Selecione um processo para visualizar seus andamentos</p>
                </div>
              ) : (
                <>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">
                          {selectedProcesso.numero_cnj || selectedProcesso.numero_processo}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          Cliente: {selectedProcesso.cliente_nome}
                        </CardDescription>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {selectedProcesso.tipo_processo}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Vara/Tribunal</p>
                        <p>{selectedProcesso.vara_tribunal || '-'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Comarca</p>
                        <p>{selectedProcesso.comarca || '-'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Advogado</p>
                        <p>{selectedProcesso.advogado_responsavel || '-'}</p>
                      </div>
                    </div>
                    
                    <Separator className="my-4" />
                    
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold flex items-center">
                        <Clock className="h-5 w-5 mr-2 text-indigo-500" />
                        Andamentos Jurídicos do Processo
                      </h3>
                      <div className="text-sm text-amber-600 mr-4">
                        <span>Somente andamentos jurídicos.</span>
                      </div>
                      
                      <Dialog open={showAndamentoForm} onOpenChange={setShowAndamentoForm}>
                        <DialogTrigger asChild>
                          <Button onClick={handleAddAndamento}>
                            Novo Andamento
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl">
                          <DialogHeader>
                            <DialogTitle>
                              {selectedAndamento ? 'Editar Andamento' : 'Novo Andamento'}
                            </DialogTitle>
                            <DialogDescription>
                              {selectedAndamento 
                                ? 'Altere os dados do andamento do processo' 
                                : 'Preencha os dados do andamento do processo'}
                            </DialogDescription>
                          </DialogHeader>
                          
                          <AndamentoForm
                            processoId={selectedProcesso.id}
                            andamento={selectedAndamento || undefined}
                            onSuccess={() => {
                              setShowAndamentoForm(false);
                              refetchAndamentos();
                              setInitialAndamentoParams({});
                            }}
                            initialTipoAndamentoId={initialAndamentoParams.tipoAndamentoId}
                            initialDescricao={initialAndamentoParams.descricao}
                          />
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    {andamentosLoading ? (
                      <div className="flex justify-center items-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin mr-2" />
                        <span>Carregando andamentos...</span>
                      </div>
                    ) : andamentos.length === 0 ? (
                      <div className="text-center text-muted-foreground py-8">
                        <p>Nenhum andamento registrado para este processo.</p>
                        <p className="mt-2">Clique em "Novo Andamento" para adicionar.</p>
                      </div>
                    ) : (
                      <div className="border rounded-md">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Data</TableHead>
                              <TableHead>Tipo</TableHead>
                              <TableHead>Descrição</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Ações</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {andamentos.map((andamento) => (
                              <TableRow key={andamento.id}>
                                <TableCell className="font-medium">
                                  {andamento.data ? new Date(andamento.data).toLocaleDateString('pt-BR') : '-'}
                                </TableCell>
                                <TableCell>
                                  {getTipoAndamento(andamento.tipo_andamento_id)}
                                </TableCell>
                                <TableCell>
                                  <div className="max-w-[250px] truncate" title={andamento.descricao}>
                                    {andamento.descricao}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge variant="outline" className={getStatusColor(andamento.status)}>
                                    {andamento.status}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  <Button variant="ghost" size="sm" onClick={() => handleEditAndamento(andamento)}>
                                    Editar
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </>
              )}
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}