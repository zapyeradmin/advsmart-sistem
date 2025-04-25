import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { queryClient, apiRequest, getQueryFn } from '@/lib/queryClient';
import { formatDate } from '@/lib/utils';

// UI components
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, FileEdit, Trash2, FileText } from 'lucide-react';
import { AndamentoForm } from './andamento-form';

// Tipos
interface TipoAndamento {
  id: number;
  nome: string;
}

interface Etapa {
  id: number;
  nome: string;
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

interface AndamentoListProps {
  processoId: number;
}

export default function AndamentoList({ processoId }: AndamentoListProps) {
  const { toast } = useToast();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedAndamento, setSelectedAndamento] = useState<Andamento | null>(null);
  
  // Buscar andamentos do processo
  const { 
    data: andamentosRaw, 
    isLoading, 
    error,
    refetch
  } = useQuery<Andamento[]>({
    queryKey: [`/api/processos/${processoId}/andamentos`],
    queryFn: getQueryFn({ on401: "throw" }),
  });
  
  // Filtrar andamentos para remover registros relacionados a pagamentos
  const andamentos = andamentosRaw?.filter(andamento => {
    // Verificar se a descrição não contém menções a pagamentos
    const descricaoLowerCase = andamento.descricao.toLowerCase();
    return !(
      descricaoLowerCase.includes('pagamento') || 
      descricaoLowerCase.includes('pago') || 
      descricaoLowerCase.includes('pagou') ||
      descricaoLowerCase.includes('parcela') ||
      descricaoLowerCase.includes('fatura') ||
      descricaoLowerCase.includes('cobrança') ||
      descricaoLowerCase.includes('recibo') ||
      descricaoLowerCase.includes('recebido')
    );
  });
  
  // Buscar tipos de andamento
  const { 
    data: tiposAndamento = []
  } = useQuery<TipoAndamento[]>({
    queryKey: ['/api/andamentos/tipos'],
    queryFn: getQueryFn({ on401: "throw" }),
  });
  
  // Buscar etapas
  const { 
    data: etapas = []
  } = useQuery<Etapa[]>({
    queryKey: ['/api/referencias/etapas'],
    queryFn: getQueryFn({ on401: "throw" }),
  });
  
  // Mutation para excluir andamento
  const excluirAndamentoMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest('DELETE', `/api/andamentos/${id}`);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Erro ao excluir andamento');
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Andamento excluído',
        description: 'O andamento foi excluído com sucesso.',
      });
      queryClient.invalidateQueries({ queryKey: [`/api/processos/${processoId}/andamentos`] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro ao excluir andamento',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Função para formatar o tipo de andamento
  const getTipoAndamento = (tipoId: number | null) => {
    if (!tipoId) return "Não especificado";
    const tipo = tiposAndamento.find(t => t.id === tipoId);
    return tipo ? tipo.nome : "Desconhecido";
  };
  
  // Função para formatar a etapa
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
  
  // Handler para edição de andamento
  const handleEdit = (andamento: Andamento) => {
    setSelectedAndamento(andamento);
    setShowEditDialog(true);
  };
  
  // Handler para exclusão de andamento
  const handleDelete = (id: number) => {
    excluirAndamentoMutation.mutate(id);
  };
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-3 text-muted-foreground">Carregando andamentos...</span>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="bg-red-50 p-4 rounded-md text-red-500 text-center">
        <p className="font-semibold">Erro ao carregar andamentos</p>
        <p className="text-sm">{(error as Error).message}</p>
      </div>
    );
  }
  
  return (
    <Card className="mt-6">
      <CardHeader className="py-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-sans flex items-center">
              <FileText className="h-5 w-5 mr-2 text-accent" />
              Andamentos do Processo
            </CardTitle>
            <CardDescription>
              Registros de movimentação e atualização do processo
            </CardDescription>
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-1" size="sm">
                <Plus className="h-4 w-4" />
                <span>Novo Andamento</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Novo Andamento</DialogTitle>
                <DialogDescription>
                  Preencha os dados do andamento do processo
                </DialogDescription>
              </DialogHeader>
              
              <AndamentoForm 
                processoId={processoId}
                onSuccess={() => {
                  setShowAddDialog(false);
                  refetch();
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        {!andamentos || andamentos.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-muted-foreground">
              Nenhum andamento registrado para este processo.
            </p>
            <p className="text-sm text-muted-foreground">
              Clique em "Novo Andamento" para adicionar o primeiro registro.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Etapa</TableHead>
                  <TableHead>Prazo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {andamentos.map((andamento) => (
                  <TableRow key={andamento.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(new Date(andamento.data))}
                    </TableCell>
                    <TableCell>
                      {getTipoAndamento(andamento.tipo_andamento_id)}
                    </TableCell>
                    <TableCell className="max-w-[250px] truncate">
                      {andamento.descricao}
                    </TableCell>
                    <TableCell>
                      {getEtapa(andamento.etapa_id)}
                    </TableCell>
                    <TableCell>
                      {andamento.data_prazo ? formatDate(new Date(andamento.data_prazo)) : '—'}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(andamento.status)}>
                        {andamento.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => handleEdit(andamento)}
                        >
                          <FileEdit className="h-4 w-4" />
                        </Button>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-8 w-8 text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza que deseja excluir este andamento? Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(andamento.id)}>
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
      
      {/* Dialog de edição */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Editar Andamento</DialogTitle>
            <DialogDescription>
              Altere os dados do andamento do processo
            </DialogDescription>
          </DialogHeader>
          
          {selectedAndamento && (
            <AndamentoForm 
              processoId={processoId}
              andamento={selectedAndamento}
              onSuccess={() => {
                setShowEditDialog(false);
                setSelectedAndamento(null);
                refetch();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}