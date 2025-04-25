import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { queryClient, apiRequest, getQueryFn } from '@/lib/queryClient';

// UI components
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

// Schema para validação
const andamentoFormSchema = z.object({
  data: z.string().min(1, 'A data é obrigatória'),
  tipo_andamento_id: z.string().min(1, 'O tipo de andamento é obrigatório'),
  descricao: z.string()
    .min(3, 'A descrição é obrigatória')
    .refine(
      (value) => {
        const lowerCaseValue = value.toLowerCase();
        return !(
          lowerCaseValue.includes('pagamento') || 
          lowerCaseValue.includes('pago') || 
          lowerCaseValue.includes('pagou') ||
          lowerCaseValue.includes('parcela') ||
          lowerCaseValue.includes('fatura') ||
          lowerCaseValue.includes('cobrança') ||
          lowerCaseValue.includes('recibo') ||
          lowerCaseValue.includes('recebido')
        );
      },
      {
        message: 'Andamentos relacionados a pagamentos devem ser registrados na seção de Pagamentos. Por favor, remova termos como "pagamento", "parcela", etc.'
      }
    ),
  etapa_id: z.string().min(1, 'A etapa é obrigatória'),
  data_prazo: z.string().optional(),
  responsavel: z.string().optional(),
  status: z.string().default('Pendente'),
  arquivos: z.string().optional(),
  observacoes: z.string().optional(),
});

type AndamentoFormValues = z.infer<typeof andamentoFormSchema>;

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

interface AndamentoFormProps {
  processoId: number;
  andamento?: Andamento;
  onSuccess: () => void;
  initialTipoAndamentoId?: string;
  initialDescricao?: string;
}

// Componente de formulário de andamento
export function AndamentoForm({ 
  processoId, 
  andamento, 
  onSuccess,
  initialTipoAndamentoId,
  initialDescricao 
}: AndamentoFormProps) {
  const { toast } = useToast();
  
  // Definir valores padrão do formulário
  const defaultValues: Partial<AndamentoFormValues> = {
    data: andamento?.data?.split('T')[0] || new Date().toISOString().split('T')[0],
    tipo_andamento_id: andamento?.tipo_andamento_id?.toString() || initialTipoAndamentoId || '',
    descricao: andamento?.descricao || initialDescricao || '',
    etapa_id: andamento?.etapa_id?.toString() || '',
    data_prazo: andamento?.data_prazo?.split('T')[0] || '',
    responsavel: andamento?.responsavel || '',
    status: andamento?.status || 'Pendente',
    arquivos: andamento?.arquivos || '',
    observacoes: andamento?.observacoes || '',
  };
  
  // Inicializar formulário
  const form = useForm<AndamentoFormValues>({
    resolver: zodResolver(andamentoFormSchema),
    defaultValues,
  });
  
  // Buscar tipos de andamento
  const { 
    data: tiposAndamento = [],
    isLoading: tiposLoading,
  } = useQuery<TipoAndamento[]>({
    queryKey: ['/api/andamentos/tipos'],
    queryFn: getQueryFn({ on401: "throw" }),
  });
  
  // Buscar etapas
  const { 
    data: etapas = [],
    isLoading: etapasLoading,
  } = useQuery<Etapa[]>({
    queryKey: ['/api/referencias/etapas'],
    queryFn: getQueryFn({ on401: "throw" }),
  });
  
  // Buscar advogados (usuários com papel = advogado)
  const {
    data: advogados = [],
    isLoading: advogadosLoading,
    refetch: refetchAdvogados,
  } = useQuery<{id: number, nome_completo: string, papel: string}[]>({
    queryKey: ['/api/referencias/advogados'],
    queryFn: getQueryFn({ on401: "throw" }),
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
  });
  
  // Forçar refetch dos advogados quando o componente é montado
  useEffect(() => {
    // Invalidar o cache para garantir que temos os dados mais recentes
    queryClient.invalidateQueries({ queryKey: ['/api/referencias/advogados'] });
    refetchAdvogados();
  }, [refetchAdvogados]);
  
  // Mutation para criar/atualizar andamento
  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const url = andamento 
        ? `/api/andamentos/${andamento.id}` 
        : `/api/processos/${processoId}/andamentos`;
        
      const method = andamento ? 'PUT' : 'POST';
      
      const res = await apiRequest(method, url, data);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || `Erro ao ${andamento ? 'atualizar' : 'criar'} andamento`);
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: `Andamento ${andamento ? 'atualizado' : 'criado'}`,
        description: `O andamento foi ${andamento ? 'atualizado' : 'criado'} com sucesso.`,
      });
      queryClient.invalidateQueries({ queryKey: [`/api/processos/${processoId}/andamentos`] });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: `Erro ao ${andamento ? 'atualizar' : 'criar'} andamento`,
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Handler para submit do formulário
  const onSubmit = (values: AndamentoFormValues) => {
    // Converter strings para números onde necessário
    const data = {
      ...values,
      tipo_andamento_id: values.tipo_andamento_id ? parseInt(values.tipo_andamento_id) : null,
      etapa_id: values.etapa_id ? parseInt(values.etapa_id) : null,
    };
    
    mutation.mutate(data);
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Data */}
          <FormField
            control={form.control}
            name="data"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data *</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Tipo de andamento */}
          <FormField
            control={form.control}
            name="tipo_andamento_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de Andamento *</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tipo de andamento" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {tiposLoading ? (
                      <div className="flex items-center justify-center p-2">
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        <span>Carregando...</span>
                      </div>
                    ) : (
                      tiposAndamento.map((tipo) => (
                        <SelectItem key={tipo.id} value={tipo.id.toString()}>
                          {tipo.nome}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        {/* Descrição */}
        <FormField
          control={form.control}
          name="descricao"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição *</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Descreva o andamento do processo..." 
                  {...field} 
                  rows={3}
                />
              </FormControl>
              <FormDescription className="text-amber-600">
                Importante: Registros de pagamentos devem ser adicionados pela aba "Pagamentos". 
                Não inclua termos como "pagamento", "parcela", etc. neste histórico.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Etapa */}
          <FormField
            control={form.control}
            name="etapa_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Etapa *</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a etapa" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {etapasLoading ? (
                      <div className="flex items-center justify-center p-2">
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        <span>Carregando...</span>
                      </div>
                    ) : (
                      etapas.map((etapa) => (
                        <SelectItem key={etapa.id} value={etapa.id.toString()}>
                          {etapa.nome}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Data de prazo */}
          <FormField
            control={form.control}
            name="data_prazo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data de Prazo</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormDescription>
                  Data limite para a realização desta etapa
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Advogado Responsável */}
          <FormField
            control={form.control}
            name="responsavel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Advogado Responsável</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value || ''}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o advogado responsável" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {advogadosLoading ? (
                      <div className="flex items-center justify-center p-2">
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        <span>Carregando...</span>
                      </div>
                    ) : (
                      advogados.map((advogado) => (
                        <SelectItem key={advogado.id} value={advogado.nome_completo}>
                          {advogado.nome_completo}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {/* Status */}
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Status do andamento" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Pendente">Pendente</SelectItem>
                    <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                    <SelectItem value="Atrasado">Atrasado</SelectItem>
                    <SelectItem value="Concluído">Concluído</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        {/* Arquivos */}
        <FormField
          control={form.control}
          name="arquivos"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Arquivos</FormLabel>
              <FormControl>
                <Input placeholder="Links para arquivos ou documentos" {...field} />
              </FormControl>
              <FormDescription>
                Insira links para documentos (separados por vírgula)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {/* Observações */}
        <FormField
          control={form.control}
          name="observacoes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Observações</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Observações adicionais..." 
                  {...field} 
                  rows={2}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end space-x-2">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {andamento ? 'Atualizar' : 'Criar'} Andamento
          </Button>
        </div>
      </form>
    </Form>
  );
}