import { useState, useEffect, useMemo } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  CalendarDays, 
  Plus, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Calendar as CalendarIcon, 
  Users, 
  MoreVertical,
  Link as LinkIcon,
  UserRound,
  Briefcase 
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
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

// Interface Compromisso redefinida para corresponder aos dados do servidor
interface Compromisso {
  id: number;
  titulo: string;
  data: string;
  hora_inicio: string;
  hora_fim?: string;
  tipo: string;
  cliente_tipo?: string;
  cliente_id?: number;
  processo_id?: number;
  local?: string;
  prioridade: string;
  notas?: string;
  status: string;
  responsavel_id?: number;
  recorrente?: boolean;
  padrao_recorrencia?: string;
  lembrete?: number;
  link_reuniao?: string;
  participantes?: string;
}

interface CompromissoItemProps {
  compromisso: Compromisso;
  clientesPF?: any[];
  clientesPJ?: any[];
  processos?: any[];
  usuarios?: any[];
}

function CompromissoItem({ compromisso, clientesPF = [], clientesPJ = [], processos = [], usuarios = [] }: CompromissoItemProps) {
  const data = new Date(compromisso.data);
  const hora = compromisso.hora_inicio || format(data, "HH:mm");
  
  // Define cores e ícones baseados no tipo
  const getTipoConfig = (tipo: string) => {
    switch (tipo) {
      case "audiencia":
        return {
          label: "Audiência",
          color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
          icon: <CalendarIcon className="h-4 w-4" />
        };
      case "prazo":
        return {
          label: "Prazo",
          color: "bg-red-500/10 text-red-500 border-red-500/20",
          icon: <Clock className="h-4 w-4" />
        };
      case "reuniao":
        return {
          label: "Reunião",
          color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
          icon: <Users className="h-4 w-4" />
        };
      default:
        return {
          label: "Evento",
          color: "bg-accent/10 text-accent border-accent/20",
          icon: <CalendarDays className="h-4 w-4" />
        };
    }
  };
  
  const tipoConfig = getTipoConfig(compromisso.tipo);
  
  // Obter nome do cliente baseado no cliente_id e cliente_tipo
  const getClienteNome = () => {
    if (compromisso.cliente_tipo === "PF" && compromisso.cliente_id) {
      const clientePF = clientesPF.find((c: any) => c.id === compromisso.cliente_id);
      return clientePF ? `${clientePF.nome} ${clientePF.sobrenome}` : "Cliente não identificado";
    }
    if (compromisso.cliente_tipo === "PJ" && compromisso.cliente_id) {
      const clientePJ = clientesPJ.find((c: any) => c.id === compromisso.cliente_id);
      return clientePJ ? clientePJ.razao_social : "Cliente não identificado";
    }
    return "Sem cliente";
  };
  
  // Obter processo associado
  const getProcessoInfo = () => {
    if (compromisso.processo_id) {
      const processo = processos.find((p: any) => p.id === compromisso.processo_id);
      return processo ? `Processo #${processo.id}` : "";
    }
    return "";
  };
  
  // Obter responsável
  const getResponsavel = () => {
    if (compromisso.responsavel_id) {
      const responsavel = usuarios.find((u: any) => u.id === compromisso.responsavel_id);
      return responsavel ? responsavel.nome_completo : "";
    }
    return "";
  };
  
  // Informações de cliente e processo
  const clienteNome = getClienteNome();
  const processoInfo = getProcessoInfo();
  const responsavel = getResponsavel();
  
  return (
    <div className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-start gap-4">
        <div className="h-12 w-12 flex-shrink-0 rounded-full bg-secondary flex items-center justify-center">
          <span className="text-lg font-medium">{hora}</span>
        </div>
        
        <div>
          <div className="font-medium flex flex-wrap items-center gap-2">
            {compromisso.titulo}
            <Badge 
              variant="outline" 
              className={tipoConfig.color}
            >
              <span className="flex items-center gap-1">
                {tipoConfig.icon}
                {tipoConfig.label}
              </span>
            </Badge>
            
            {compromisso.prioridade === "alta" && (
              <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">
                Urgente
              </Badge>
            )}
          </div>
          
          <div className="text-sm text-muted-foreground mt-1">
            {clienteNome && (
              <span>
                <span className="font-medium">Cliente:</span> {clienteNome} {" | "}
              </span>
            )}
            {processoInfo && (
              <span>
                <span className="font-medium">Processo:</span> {processoInfo} {" | "}
              </span>
            )}
            {compromisso.local && (
              <span>
                <span className="font-medium">Local:</span> {compromisso.local} {" | "}
              </span>
            )}
            {responsavel && (
              <span>
                <span className="font-medium">Responsável:</span> {responsavel}
              </span>
            )}
          </div>
          
          {compromisso.notas && (
            <div className="text-sm mt-2 bg-secondary p-2 rounded-md">
              {compromisso.notas}
            </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-2 md:flex-shrink-0">
        <Button variant="outline" size="sm">Editar</Button>
        <Button variant="outline" size="icon" className="h-8 w-8">
          <CheckCircle2 className="h-4 w-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Reagendar</DropdownMenuItem>
            <DropdownMenuItem>Compartilhar</DropdownMenuItem>
            <DropdownMenuItem>Adicionar lembrete</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">Cancelar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

// Schema de validação para o formulário de compromisso
const compromissoFormSchema = z.object({
  titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
  data: z.date({ required_error: "Selecione uma data" }),
  hora_inicio: z.string().min(1, "Informe a hora de início"),
  hora_fim: z.string().optional(),
  tipo: z.enum(["audiencia", "prazo", "reuniao", "evento"], {
    required_error: "Selecione um tipo de compromisso"
  }),
  cliente_tipo: z.enum(["PF", "PJ"]).optional(),
  cliente_id: z.number().optional(),
  processo_id: z.number().optional(),
  responsavel_id: z.number().optional(),
  local: z.string().optional(),
  prioridade: z.enum(["baixa", "media", "alta"]).default("media"),
  notas: z.string().optional(),
  recorrente: z.boolean().default(false),
  link_reuniao: z.string().optional(),
  participantes: z.string().optional(),
});

type CompromissoFormValues = z.infer<typeof compromissoFormSchema>;

function CompromissoForm({ 
  onClose, 
  dataInicial = new Date(),
  onSuccess
}: { 
  onClose: () => void, 
  dataInicial?: Date, 
  onSuccess?: () => void 
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [clienteTipoSelecionado, setClienteTipoSelecionado] = useState<"PF" | "PJ" | null>(null);
  const [clienteIdSelecionado, setClienteIdSelecionado] = useState<number | null>(null);
  
  // Obter dados para os selects
  const { data: tiposCompromisso } = useQuery({
    queryKey: ["/api/agenda/tipos"],
    enabled: true
  });
  
  const { data: prioridadesCompromisso } = useQuery({
    queryKey: ["/api/agenda/prioridades"],
    enabled: true
  });
  
  const { data: clientesPF } = useQuery({
    queryKey: ["/api/clientes/pf"],
    enabled: true
  });
  
  const { data: clientesPJ } = useQuery({
    queryKey: ["/api/clientes/pj"],
    enabled: true
  });
  
  const { data: processos } = useQuery({
    queryKey: ["/api/processos"],
    enabled: true
  });
  
  const { data: advogados } = useQuery({
    queryKey: ["/api/referencias/advogados"],
    enabled: true
  });
  
  const { data: usuarios } = useQuery({
    queryKey: ["/api/usuarios"],
    enabled: true
  });
  
  // Mostrar todos os processos quando um cliente for selecionado
  // Como os processos não têm a associação com cliente_pf_id/cliente_pj_id, mostraremos todos
  const processosFiltrados = useMemo(() => {
    if (!processos || !clienteIdSelecionado) return processos;
    
    // Para esta versão, vamos mostrar todos os processos quando um cliente for selecionado
    // No futuro, quando os processos tiverem as associações corretas, este filtro pode ser ajustado
    return processos;
    
  }, [processos, clienteIdSelecionado]);

  // Valores padrão para o formulário
  const defaultValues: Partial<CompromissoFormValues> = {
    data: dataInicial,
    hora_inicio: format(new Date(), "HH:mm"),
    tipo: "evento",
    prioridade: "media",
    recorrente: false,
  };

  // Definir o formulário
  const form = useForm<CompromissoFormValues>({
    resolver: zodResolver(compromissoFormSchema),
    defaultValues,
  });
  
  const [clienteTipo, setClienteTipo] = useState<"PF" | "PJ" | undefined>();
  
  // Mutação para criar um novo compromisso
  const criarCompromissoMutation = useMutation({
    mutationFn: async (data: CompromissoFormValues) => {
      // Precisamos garantir que a data seja enviada como objeto Date
      // O JSON.stringify converte Date para string, vamos ajustar isso
      // usando estruturas nativas para que o Zod possa validar como Date
      
      // Usar diretamente o objeto data sem formatação para string
      const compromissoData = {
        ...data,
        status: "pendente",
      };
      
      // Logging para debug
      console.log("Enviando data:", data.data, "Tipo:", typeof data.data);
      
      const res = await apiRequest("POST", "/api/agenda/compromissos", compromissoData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Compromisso criado",
        description: "O compromisso foi criado com sucesso!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/agenda/compromissos"] });
      if (onSuccess) onSuccess();
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar compromisso",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Submit do formulário
  const onSubmit = (data: CompromissoFormValues) => {
    criarCompromissoMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-6">
            <FormField
              control={form.control}
              name="titulo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome do compromisso" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="data"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data</FormLabel>
                    <FormControl>
                      <div className="border rounded-md p-1">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                          initialFocus
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="tipo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {tiposCompromisso ? (
                            tiposCompromisso.map((tipo: any) => (
                              <SelectItem key={tipo.id} value={tipo.id}>
                                {tipo.nome}
                              </SelectItem>
                            ))
                          ) : (
                            <>
                              <SelectItem value="audiencia">Audiência</SelectItem>
                              <SelectItem value="prazo">Prazo</SelectItem>
                              <SelectItem value="reuniao">Reunião</SelectItem>
                              <SelectItem value="evento">Evento</SelectItem>
                            </>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="prioridade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prioridade</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a prioridade" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {prioridadesCompromisso ? (
                            prioridadesCompromisso.map((prioridade: any) => (
                              <SelectItem key={prioridade.id} value={prioridade.id}>
                                {prioridade.nome}
                              </SelectItem>
                            ))
                          ) : (
                            <>
                              <SelectItem value="baixa">Baixa</SelectItem>
                              <SelectItem value="media">Média</SelectItem>
                              <SelectItem value="alta">Alta</SelectItem>
                            </>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="hora_inicio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hora de Início</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="hora_fim"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hora de Término</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="local"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Local</FormLabel>
                  <FormControl>
                    <Input placeholder="Local do compromisso" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label>Cliente</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                  <Select 
                    onValueChange={(value: "PF" | "PJ") => {
                      setClienteTipo(value);
                      setClienteTipoSelecionado(value);
                      setClienteIdSelecionado(null);
                      form.setValue("cliente_id", undefined);
                      form.setValue("processo_id", undefined);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Tipo de Cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PF">Pessoa Física</SelectItem>
                      <SelectItem value="PJ">Pessoa Jurídica</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  {clienteTipo === "PF" && (
                    <FormField
                      control={form.control}
                      name="cliente_id"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormControl>
                            <Select
                              onValueChange={(value) => {
                                const clienteId = parseInt(value);
                                field.onChange(clienteId);
                                setClienteIdSelecionado(clienteId);
                                form.setValue("processo_id", undefined);
                              }}
                              value={field.value?.toString()}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o cliente" />
                              </SelectTrigger>
                              <SelectContent>
                                {clientesPF?.map((cliente: any) => (
                                  <SelectItem key={cliente.id} value={cliente.id.toString()}>
                                    {cliente.nome_completo}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  
                  {clienteTipo === "PJ" && (
                    <FormField
                      control={form.control}
                      name="cliente_id"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormControl>
                            <Select
                              onValueChange={(value) => {
                                const clienteId = parseInt(value);
                                field.onChange(clienteId);
                                setClienteIdSelecionado(clienteId);
                                form.setValue("processo_id", undefined);
                              }}
                              value={field.value?.toString()}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o cliente" />
                              </SelectTrigger>
                              <SelectContent>
                                {clientesPJ?.map((cliente: any) => (
                                  <SelectItem key={cliente.id} value={cliente.id.toString()}>
                                    {cliente.razao_social}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="processo_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Processo Relacionado</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={(value) => field.onChange(parseInt(value))}
                          value={field.value?.toString()}
                          disabled={!clienteIdSelecionado}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={clienteIdSelecionado ? "Selecione o processo (opcional)" : "Selecione um cliente primeiro"} />
                          </SelectTrigger>
                          <SelectContent>
                            {processosFiltrados && processosFiltrados.length > 0 ? 
                              processosFiltrados.map((processo: any) => (
                                <SelectItem key={processo.id} value={processo.id.toString()}>
                                  {processo.numero_cnj || `Processo #${processo.id}`}
                                </SelectItem>
                              ))
                              : 
                              <SelectItem value="no-results" disabled>
                                Nenhum processo encontrado
                              </SelectItem>
                            }
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="responsavel_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Usuário Responsável</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={(value) => field.onChange(parseInt(value))}
                          value={field.value?.toString()}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o responsável" />
                          </SelectTrigger>
                          <SelectContent>
                            {usuarios && usuarios.length > 0 ? 
                              usuarios.map((usuario: any) => (
                                <SelectItem key={usuario.id} value={usuario.id.toString()}>
                                  {usuario.nome_completo || usuario.username}
                                </SelectItem>
                              ))
                              : 
                              <SelectItem value="no-results" disabled>
                                Nenhum usuário encontrado
                              </SelectItem>
                            }
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormDescription>
                        Usuário responsável pelo compromisso
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            <FormField
              control={form.control}
              name="notas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Anotações</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Observações sobre o compromisso"
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="link_reuniao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Link da Reunião</FormLabel>
                  <FormControl>
                    <div className="flex">
                      <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-muted-foreground">
                        <LinkIcon className="h-4 w-4" />
                      </span>
                      <Input placeholder="URL da reunião virtual" {...field} className="rounded-l-none" />
                    </div>
                  </FormControl>
                  <FormDescription>
                    Para reuniões virtuais (Zoom, Meet, Teams, etc.)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="recorrente"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                      <span>Compromisso recorrente</span>
                    </div>
                  </FormControl>
                  <FormDescription>
                    Marque esta opção para eventos que se repetem regularmente
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </ScrollArea>
        
        <DialogFooter className="mt-6 pt-4 border-t">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={criarCompromissoMutation.isPending}>
            {criarCompromissoMutation.isPending ? (
              <>
                <span className="mr-2">Salvando...</span>
                <span className="animate-spin">⏳</span>
              </>
            ) : (
              "Salvar Compromisso"
            )}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export default function AgendaPage() {
  const [activeTab, setActiveTab] = useState("calendario");
  const [date, setDate] = useState<Date>(new Date());
  const [filtroEvento, setFiltroEvento] = useState("todos");
  const [showCompromissoForm, setShowCompromissoForm] = useState(false);
  
  // Consulta para buscar compromissos
  const { data: todosCompromissos = [] } = useQuery<Compromisso[]>({
    queryKey: ["/api/agenda/compromissos"],
    enabled: true
  });
  
  // Consulta para buscar clientes e processos para associar aos compromissos
  const { data: clientesPF = [] } = useQuery<any[]>({
    queryKey: ["/api/clientes/pf"],
    enabled: true
  });
  
  const { data: clientesPJ = [] } = useQuery<any[]>({
    queryKey: ["/api/clientes/pj"],
    enabled: true
  });
  
  const { data: processos = [] } = useQuery<any[]>({
    queryKey: ["/api/processos"],
    enabled: true
  });
  
  const { data: usuarios = [] } = useQuery<any[]>({
    queryKey: ["/api/usuarios"],
    enabled: true
  });
  
  // Filtra compromissos pela data selecionada
  const compromissosDoDia = todosCompromissos.filter((compromisso: Compromisso) => {
    if (!compromisso.data) return false;
    
    const dataCompromisso = new Date(compromisso.data);
    return (
      dataCompromisso.getDate() === date.getDate() &&
      dataCompromisso.getMonth() === date.getMonth() &&
      dataCompromisso.getFullYear() === date.getFullYear()
    );
  }).filter((compromisso: Compromisso) => {
    if (filtroEvento === "todos") return true;
    return compromisso.tipo === filtroEvento;
  });
  
  // Ordena pela hora de início
  const compromissosOrdenados = [...compromissosDoDia].sort((a: Compromisso, b: Compromisso) => {
    const horaA = a.hora_inicio || "00:00";
    const horaB = b.hora_inicio || "00:00";
    return horaA.localeCompare(horaB);
  });
  
  // Formata para exibição
  const dataFormatada = format(date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <CalendarDays className="h-7 w-7 text-accent" />
                Agenda
              </h1>
              <p className="text-muted-foreground">Gerencie compromissos, audiências e prazos</p>
            </div>
            <div className="flex items-center gap-3">
              <Button className="flex items-center gap-2" onClick={() => setShowCompromissoForm(true)}>
                <Plus className="h-4 w-4" />
                <span>Novo Compromisso</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Dialog para criação de novo compromisso */}
        <Dialog open={showCompromissoForm} onOpenChange={setShowCompromissoForm}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle>Novo Compromisso</DialogTitle>
              <DialogDescription>
                Adicione um novo compromisso à agenda. Preencha todos os campos obrigatórios.
              </DialogDescription>
            </DialogHeader>
            <CompromissoForm 
              onClose={() => setShowCompromissoForm(false)} 
              dataInicial={date}
              onSuccess={() => {
                // Recarregar compromissos após criação bem-sucedida
                queryClient.invalidateQueries({ queryKey: ["/api/agenda/compromissos"] });
              }}
            />
          </DialogContent>
        </Dialog>
        
        {/* Tabs e conteúdo */}
        <div className="mt-6">
          <Tabs defaultValue="calendario" onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="calendario">Calendário</TabsTrigger>
              <TabsTrigger value="prazos">Prazos</TabsTrigger>
              <TabsTrigger value="audiencias">Audiências</TabsTrigger>
              <TabsTrigger value="reunioes">Reuniões</TabsTrigger>
            </TabsList>
            
            {/* Calendario Content */}
            <TabsContent value="calendario" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Calendário */}
                <Card className="md:col-span-1">
                  <CardContent className="pt-6">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(date) => date && setDate(date)}
                      className="rounded-md border"
                    />
                    
                    <div className="mt-6 space-y-4">
                      <div className="space-y-2">
                        <h3 className="font-medium">Resumo do Mês</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex items-center gap-2 py-2 px-3 bg-secondary rounded-md">
                            <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                              <CalendarIcon className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Total</p>
                              <p className="font-medium">28 eventos</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 py-2 px-3 bg-secondary rounded-md">
                            <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                              <Clock className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Esta semana</p>
                              <p className="font-medium">8 eventos</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 py-2 px-3 bg-secondary rounded-md">
                            <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                              <CheckCircle2 className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Concluídos</p>
                              <p className="font-medium">14 eventos</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 py-2 px-3 bg-secondary rounded-md">
                            <div className="h-8 w-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                              <AlertCircle className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Urgentes</p>
                              <p className="font-medium">5 eventos</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="font-medium">Filtros Rápidos</h3>
                        <div className="space-y-2">
                          <Button variant="outline" className="w-full justify-start">
                            <CalendarIcon className="mr-2 h-4 w-4 text-accent" />
                            Ver mês completo
                          </Button>
                          <Button variant="outline" className="w-full justify-start">
                            <AlertCircle className="mr-2 h-4 w-4 text-red-500" />
                            Mostrar apenas urgentes
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Lista de compromissos */}
                <Card className="md:col-span-2">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg font-sans">
                      Agenda para {dataFormatada}
                    </CardTitle>
                    
                    <div className="flex items-center gap-2">
                      <Select
                        value={filtroEvento}
                        onValueChange={setFiltroEvento}
                      >
                        <SelectTrigger className="w-[160px]">
                          <SelectValue placeholder="Filtrar por tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todos">Todos os Eventos</SelectItem>
                          <SelectItem value="audiencia">Audiências</SelectItem>
                          <SelectItem value="prazo">Prazos</SelectItem>
                          <SelectItem value="reuniao">Reuniões</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Button variant="outline" size="icon">
                        <Filter className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-4">
                    {compromissosOrdenados.length > 0 ? (
                      <div className="divide-y">
                        {compromissosOrdenados.map((compromisso) => (
                          <CompromissoItem 
                            key={compromisso.id} 
                            compromisso={compromisso}
                            clientesPF={clientesPF}
                            clientesPJ={clientesPJ}
                            processos={processos}
                            usuarios={usuarios}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="py-8 text-center">
                        <CalendarIcon className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                        <p className="mt-2 text-muted-foreground">
                          Nenhum compromisso agendado para esta data
                        </p>
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setShowCompromissoForm(true)}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Adicionar Compromisso
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Prazos Content */}
            <TabsContent value="prazos" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-sans">Prazos Processuais</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative max-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Buscar prazos..." 
                        className="pl-10"
                      />
                    </div>
                    <Button 
                      className="flex items-center gap-2"
                      onClick={() => {
                        setShowCompromissoForm(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Novo Prazo</span>
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  {todosCompromissos.filter((c: Compromisso) => c.tipo === "prazo").length > 0 ? (
                    <div className="divide-y">
                      {todosCompromissos
                        .filter((c: Compromisso) => c.tipo === "prazo")
                        .map((compromisso: Compromisso) => (
                          <CompromissoItem 
                            key={compromisso.id} 
                            compromisso={compromisso} 
                            clientesPF={clientesPF}
                            clientesPJ={clientesPJ}
                            processos={processos}
                            usuarios={usuarios}
                          />
                        ))
                      }
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <Clock className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                      <p className="mt-2 text-muted-foreground">
                        Nenhum prazo cadastrado
                      </p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => setShowCompromissoForm(true)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Adicionar Prazo
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Audiências Content */}
            <TabsContent value="audiencias" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-sans">Audiências Agendadas</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative max-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Buscar audiências..." 
                        className="pl-10"
                      />
                    </div>
                    <Button 
                      className="flex items-center gap-2"
                      onClick={() => {
                        setShowCompromissoForm(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Nova Audiência</span>
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  {todosCompromissos.filter((c: Compromisso) => c.tipo === "audiencia").length > 0 ? (
                    <div className="divide-y">
                      {todosCompromissos
                        .filter((c: Compromisso) => c.tipo === "audiencia")
                        .map((compromisso: Compromisso) => (
                          <CompromissoItem 
                            key={compromisso.id} 
                            compromisso={compromisso} 
                            clientesPF={clientesPF}
                            clientesPJ={clientesPJ}
                            processos={processos}
                            usuarios={usuarios}
                          />
                        ))
                      }
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <CalendarIcon className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                      <p className="mt-2 text-muted-foreground">
                        Nenhuma audiência agendada
                      </p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => setShowCompromissoForm(true)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Adicionar Audiência
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Reuniões Content */}
            <TabsContent value="reunioes" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-sans">Reuniões Agendadas</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative max-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Buscar reuniões..." 
                        className="pl-10"
                      />
                    </div>
                    <Button 
                      className="flex items-center gap-2"
                      onClick={() => {
                        setShowCompromissoForm(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Nova Reunião</span>
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  {todosCompromissos.filter((c: Compromisso) => c.tipo === "reuniao").length > 0 ? (
                    <div className="divide-y">
                      {todosCompromissos
                        .filter((c: Compromisso) => c.tipo === "reuniao")
                        .map((compromisso: Compromisso) => (
                          <CompromissoItem 
                            key={compromisso.id} 
                            compromisso={compromisso} 
                            clientesPF={clientesPF}
                            clientesPJ={clientesPJ}
                            processos={processos}
                            usuarios={usuarios}
                          />
                        ))
                      }
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <Users className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                      <p className="mt-2 text-muted-foreground">
                        Nenhuma reunião agendada
                      </p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => setShowCompromissoForm(true)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Adicionar Reunião
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}