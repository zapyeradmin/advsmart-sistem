import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import Layout from "@/components/layout";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSidebar } from "@/hooks/use-sidebar";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, Plus, Trash, PlusCircle, Check, AlertCircle, Clock, X } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { tipoTarefaEnum, statusTarefaEnum } from "@shared/schema";

// Componente para as tarefas individuais
const TarefasIndividuais = () => {
  const { toast } = useToast();
  const { sidebarOpen } = useSidebar();
  const { user } = useAuth();
  const [openTarefaDialog, setOpenTarefaDialog] = useState(false);
  const [selectedTarefa, setSelectedTarefa] = useState(null);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");

  // Consulta para buscar tarefas individuais do usuário atual
  const { data: tarefas, isLoading } = useQuery({
    queryKey: ["/api/tarefas", "individual", user?.id],
    queryFn: async () => {
      const response = await fetch(`/api/tarefas?tipo=individual&usuario_id=${user?.id}`);
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas");
      }
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Consulta para buscar processos para o select
  const { data: processos } = useQuery({
    queryKey: ["/api/processos"],
    queryFn: async () => {
      const response = await fetch("/api/processos");
      if (!response.ok) {
        throw new Error("Erro ao carregar processos");
      }
      return response.json();
    },
  });

  // Mutation para criar nova tarefa
  const createTarefaMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/tarefas", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tarefa criada com sucesso",
        description: "A tarefa foi adicionada à sua lista.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
      setOpenTarefaDialog(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao criar tarefa",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Mutation para atualizar tarefa
  const updateTarefaMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PATCH", `/api/tarefas/${data.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tarefa atualizada com sucesso",
        description: "As alterações foram salvas.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
      setOpenTarefaDialog(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao atualizar tarefa",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Mutation para concluir tarefa
  const concluirTarefaMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("PATCH", `/api/tarefas/${id}`, { 
        status: "tarefa_finalizada" 
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tarefa concluída",
        description: "A tarefa foi marcada como concluída.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao concluir tarefa",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Formulário para criação/edição de tarefas
  const form = useForm({
    resolver: zodResolver(
      z.object({
        titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
        data_inicio: z.date({ required_error: "Selecione a data de início" }),
        data_fim: z.date({ required_error: "Selecione a data de conclusão" }),
        prioridade: z.enum(["urgente", "moderado", "leve"]),
        processo_id: z.number().optional(),
        descricao: z.string().min(5, "A descrição deve ter pelo menos 5 caracteres"),
        observacoes: z.string().optional(),
      })
    ),
    defaultValues: {
      titulo: "",
      prioridade: "moderado" as const,
      descricao: "",
      observacoes: "",
    },
  });

  // Função para abrir o dialog de criar/editar tarefa
  const handleOpenTarefaDialog = (tarefa = null) => {
    if (tarefa) {
      setDialogMode("edit");
      setSelectedTarefa(tarefa);
      
      form.reset({
        titulo: tarefa.titulo,
        data_inicio: new Date(tarefa.data_inicio),
        data_fim: new Date(tarefa.data_fim),
        prioridade: tarefa.prioridade,
        processo_id: tarefa.processo_id || undefined,
        descricao: tarefa.descricoes?.[0]?.conteudo || "",
        observacoes: tarefa.observacoes || "",
      });
    } else {
      setDialogMode("create");
      setSelectedTarefa(null);
      form.reset({
        titulo: "",
        prioridade: "moderado" as const,
        descricao: "",
        observacoes: "",
      });
    }
    
    setOpenTarefaDialog(true);
  };

  // Função para lidar com o envio do formulário
  const onSubmit = (data: any) => {
    if (dialogMode === "create") {
      createTarefaMutation.mutate({
        titulo: data.titulo,
        data_inicio: data.data_inicio,
        data_fim: data.data_fim,
        tipo: "individual",
        prioridade: data.prioridade,
        processo_id: data.processo_id,
        status: "em_andamento",
        usuario_id: user?.id,
        descricoes: [
          {
            conteudo: data.descricao,
            data_criacao: new Date(),
          }
        ],
        observacoes: data.observacoes,
      });
    } else if (dialogMode === "edit" && selectedTarefa) {
      updateTarefaMutation.mutate({
        id: selectedTarefa.id,
        titulo: data.titulo,
        data_inicio: data.data_inicio,
        data_fim: data.data_fim,
        prioridade: data.prioridade,
        processo_id: data.processo_id,
        observacoes: data.observacoes,
        descricoes: [
          {
            conteudo: data.descricao,
            data_criacao: new Date(),
          }
        ],
      });
    }
  };

  const getPrioridadeColor = (prioridade: string) => {
    switch (prioridade) {
      case "urgente":
        return "bg-red-500";
      case "moderado":
        return "bg-yellow-500";
      case "leve":
        return "bg-green-500";
      default:
        return "bg-blue-500";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "nao_iniciada":
        return <Clock className="h-4 w-4 text-slate-500" />;
      case "em_andamento":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case "tarefa_finalizada":
        return <Check className="h-4 w-4 text-green-500" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "nao_iniciada":
        return "Não Iniciada";
      case "em_andamento":
        return "Em Andamento";
      case "tarefa_finalizada":
        return "Finalizada";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-2">
        <h2 className="text-2xl font-bold">Tarefas Individuais</h2>
        <Button onClick={() => handleOpenTarefaDialog()} size="lg" className="gap-2">
          <Plus className="h-5 w-5" />
          Nova Tarefa
        </Button>
      </div>

      <ScrollArea className={cn(
        "h-[calc(100vh-400px)] pb-4",
        sidebarOpen ? "" : "lg:h-[calc(100vh-300px)]"
      )}>
        {isLoading ? (
          <div className="flex justify-center p-8">
            <div className="animate-spin h-8 w-8 border-t-2 border-accent rounded-full"></div>
          </div>
        ) : !tarefas || tarefas.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <div className="rounded-full bg-muted p-3 mb-4">
              <PlusCircle className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-lg">Nenhuma tarefa encontrada</h3>
            <p className="text-muted-foreground mt-2">
              Você não tem tarefas individuais. Clique no botão "Nova Tarefa" para criar.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {tarefas.map((tarefa: any) => (
              <Card key={tarefa.id} className="overflow-hidden">
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(tarefa.status)}
                      <span className="text-sm font-medium">{getStatusText(tarefa.status)}</span>
                    </div>
                    <div 
                      className={cn(
                        "w-3 h-3 rounded-full", 
                        getPrioridadeColor(tarefa.prioridade)
                      )} 
                    />
                  </div>
                  <CardTitle className="text-lg mt-2">{tarefa.titulo}</CardTitle>
                  <CardDescription className="text-xs">
                    {format(new Date(tarefa.data_inicio), "dd/MM/yyyy")} - {format(new Date(tarefa.data_fim), "dd/MM/yyyy")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                  {tarefa.descricoes && tarefa.descricoes[0] && (
                    <p className="text-sm mb-2 text-muted-foreground line-clamp-2">
                      {tarefa.descricoes[0].conteudo}
                    </p>
                  )}
                  
                  {tarefa.processo_id && (
                    <Badge variant="outline" className="mb-2">
                      Processo #{tarefa.processo_id}
                    </Badge>
                  )}
                  
                  <div className="flex justify-between mt-4">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleOpenTarefaDialog(tarefa)}
                    >
                      Editar
                    </Button>
                    
                    {tarefa.status !== "tarefa_finalizada" && (
                      <Button 
                        variant="default" 
                        size="sm"
                        onClick={() => concluirTarefaMutation.mutate(tarefa.id)}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Concluir
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>

      <Dialog open={openTarefaDialog} onOpenChange={setOpenTarefaDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "create" ? "Nova Tarefa Individual" : "Editar Tarefa"}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === "create" 
                ? "Crie uma nova tarefa individual com as informações abaixo." 
                : "Edite as informações da tarefa selecionada."}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="titulo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título</FormLabel>
                    <FormControl>
                      <Input placeholder="Título da tarefa" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="data_inicio"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Data de Início</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "dd/MM/yyyy", { locale: ptBR })
                              ) : (
                                <span>Selecione uma data</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            locale={ptBR}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="data_fim"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Data de Conclusão</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "dd/MM/yyyy", { locale: ptBR })
                              ) : (
                                <span>Selecione uma data</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            locale={ptBR}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="prioridade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prioridade</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a prioridade" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="urgente">Urgente</SelectItem>
                          <SelectItem value="moderado">Moderado</SelectItem>
                          <SelectItem value="leve">Leve</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="processo_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Processo (Opcional)</FormLabel>
                      <Select 
                        onValueChange={(value) => field.onChange(parseInt(value))} 
                        defaultValue={field.value?.toString()}
                        value={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um processo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {processos?.map((processo: any) => (
                            <SelectItem key={processo.id} value={processo.id.toString()}>
                              {processo.numero_processo || `Processo #${processo.id}`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Associe esta tarefa a um processo existente (opcional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="descricao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Descreva detalhes sobre a tarefa" 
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
                name="observacoes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observações (Opcional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Observações adicionais sobre a tarefa" 
                        className="min-h-[80px]" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpenTarefaDialog(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createTarefaMutation.isPending || updateTarefaMutation.isPending}>
                  {createTarefaMutation.isPending || updateTarefaMutation.isPending ? (
                    <>
                      <span className="animate-spin mr-2">◌</span>
                      Salvando...
                    </>
                  ) : (
                    dialogMode === "create" ? "Criar Tarefa" : "Salvar Alterações"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Componente para as tarefas em equipe
const TarefasEquipe = () => {
  const { toast } = useToast();
  const { sidebarOpen } = useSidebar();
  const { user } = useAuth();
  const [openTarefaDialog, setOpenTarefaDialog] = useState(false);
  const [selectedTarefa, setSelectedTarefa] = useState(null);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");

  // Consulta para buscar tarefas de equipe
  const { data: tarefas, isLoading } = useQuery({
    queryKey: ["/api/tarefas", "equipe"],
    queryFn: async () => {
      const response = await fetch(`/api/tarefas?tipo=equipe`);
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas de equipe");
      }
      return response.json();
    },
  });

  // Consulta para buscar usuários para atribuições
  const { data: usuarios } = useQuery({
    queryKey: ["/api/usuarios"],
    queryFn: async () => {
      const response = await fetch("/api/usuarios");
      if (!response.ok) {
        throw new Error("Erro ao carregar usuários");
      }
      return response.json();
    },
  });

  // Consulta para buscar processos para o select
  const { data: processos } = useQuery({
    queryKey: ["/api/processos"],
    queryFn: async () => {
      const response = await fetch("/api/processos");
      if (!response.ok) {
        throw new Error("Erro ao carregar processos");
      }
      return response.json();
    },
  });

  // Mutation para criar nova tarefa de equipe
  const createTarefaMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/tarefas", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tarefa de equipe criada com sucesso",
        description: "A tarefa foi adicionada à lista de tarefas da equipe.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
      setOpenTarefaDialog(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao criar tarefa de equipe",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Mutation para atualizar tarefa
  const updateTarefaMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PATCH", `/api/tarefas/${data.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tarefa atualizada com sucesso",
        description: "As alterações foram salvas.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
      setOpenTarefaDialog(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao atualizar tarefa",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Mutation para concluir tarefa
  const concluirTarefaMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("PATCH", `/api/tarefas/${id}`, { 
        status: "tarefa_finalizada" 
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tarefa concluída",
        description: "A tarefa foi marcada como concluída.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao concluir tarefa",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Formulário para criação/edição de tarefas de equipe
  const form = useForm({
    resolver: zodResolver(
      z.object({
        titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
        data_inicio: z.date({ required_error: "Selecione a data de início" }),
        data_fim: z.date({ required_error: "Selecione a data de conclusão" }),
        prioridade: z.enum(["super_urgente", "urgente", "moderado", "leve"]),
        processo_id: z.number().optional(),
        descricao: z.string().min(5, "A descrição deve ter pelo menos 5 caracteres"),
        observacoes: z.string().optional(),
        usuario_ids: z.array(z.number()).min(1, "Selecione pelo menos um usuário"),
      })
    ),
    defaultValues: {
      titulo: "",
      prioridade: "moderado" as const,
      descricao: "",
      observacoes: "",
      usuario_ids: [],
    },
  });

  // Função para abrir o dialog de criar/editar tarefa
  const handleOpenTarefaDialog = (tarefa = null) => {
    if (tarefa) {
      setDialogMode("edit");
      setSelectedTarefa(tarefa);
      
      // Extrair IDs de usuários atribuídos
      const usuarioIds = tarefa.atribuicoes?.map((atribuicao: any) => atribuicao.usuario_id) || [];
      
      form.reset({
        titulo: tarefa.titulo,
        data_inicio: new Date(tarefa.data_inicio),
        data_fim: new Date(tarefa.data_fim),
        prioridade: tarefa.prioridade,
        processo_id: tarefa.processo_id || undefined,
        descricao: tarefa.descricoes?.[0]?.conteudo || "",
        observacoes: tarefa.observacoes || "",
        usuario_ids: usuarioIds,
      });
    } else {
      setDialogMode("create");
      setSelectedTarefa(null);
      form.reset({
        titulo: "",
        prioridade: "moderado" as const,
        descricao: "",
        observacoes: "",
        usuario_ids: [],
      });
    }
    
    setOpenTarefaDialog(true);
  };

  // Função para lidar com o envio do formulário
  const onSubmit = (data: any) => {
    if (dialogMode === "create") {
      createTarefaMutation.mutate({
        titulo: data.titulo,
        data_inicio: data.data_inicio,
        data_fim: data.data_fim,
        tipo: "equipe",
        prioridade: data.prioridade,
        processo_id: data.processo_id,
        status: "em_andamento",
        atribuicoes: data.usuario_ids.map((id: number) => ({
          usuario_id: id,
        })),
        descricoes: [
          {
            conteudo: data.descricao,
            data_criacao: new Date(),
          }
        ],
        observacoes: data.observacoes,
      });
    } else if (dialogMode === "edit" && selectedTarefa) {
      updateTarefaMutation.mutate({
        id: selectedTarefa.id,
        titulo: data.titulo,
        data_inicio: data.data_inicio,
        data_fim: data.data_fim,
        prioridade: data.prioridade,
        processo_id: data.processo_id,
        observacoes: data.observacoes,
        atribuicoes: data.usuario_ids.map((id: number) => ({
          usuario_id: id,
        })),
        descricoes: [
          {
            conteudo: data.descricao,
            data_criacao: new Date(),
          }
        ],
      });
    }
  };

  const getPrioridadeColor = (prioridade: string) => {
    switch (prioridade) {
      case "super_urgente":
        return "bg-purple-600";
      case "urgente":
        return "bg-red-500";
      case "moderado":
        return "bg-yellow-500";
      case "leve":
        return "bg-green-500";
      default:
        return "bg-blue-500";
    }
  };

  const getPrioridadeText = (prioridade: string) => {
    switch (prioridade) {
      case "super_urgente":
        return "Super Urgente";
      case "urgente":
        return "Urgente";
      case "moderado":
        return "Moderado";
      case "leve":
        return "Leve";
      default:
        return prioridade;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "nao_iniciada":
        return <Clock className="h-4 w-4 text-slate-500" />;
      case "em_andamento":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case "tarefa_finalizada":
        return <Check className="h-4 w-4 text-green-500" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "nao_iniciada":
        return "Não Iniciada";
      case "em_andamento":
        return "Em Andamento";
      case "tarefa_finalizada":
        return "Finalizada";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-2">
        <h2 className="text-2xl font-bold">Tarefas em Equipe</h2>
        <Button onClick={() => handleOpenTarefaDialog()} size="lg" className="gap-2">
          <Plus className="h-5 w-5" />
          Nova Tarefa de Equipe
        </Button>
      </div>

      <ScrollArea className={cn(
        "h-[calc(100vh-400px)] pb-4",
        sidebarOpen ? "" : "lg:h-[calc(100vh-300px)]"
      )}>
        {isLoading ? (
          <div className="flex justify-center p-8">
            <div className="animate-spin h-8 w-8 border-t-2 border-accent rounded-full"></div>
          </div>
        ) : !tarefas || tarefas.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <div className="rounded-full bg-muted p-3 mb-4">
              <PlusCircle className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-lg">Nenhuma tarefa de equipe encontrada</h3>
            <p className="text-muted-foreground mt-2">
              Não há tarefas de equipe cadastradas. Clique no botão "Nova Tarefa de Equipe" para criar.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {tarefas.map((tarefa: any) => (
              <Card key={tarefa.id} className="overflow-hidden">
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(tarefa.status)}
                      <span className="text-sm font-medium">{getStatusText(tarefa.status)}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-medium">
                        {getPrioridadeText(tarefa.prioridade)}
                      </span>
                      <div 
                        className={cn(
                          "w-3 h-3 rounded-full", 
                          getPrioridadeColor(tarefa.prioridade)
                        )} 
                      />
                    </div>
                  </div>
                  <CardTitle className="text-lg mt-2">{tarefa.titulo}</CardTitle>
                  <CardDescription className="text-xs">
                    {format(new Date(tarefa.data_inicio), "dd/MM/yyyy")} - {format(new Date(tarefa.data_fim), "dd/MM/yyyy")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                  {tarefa.descricoes && tarefa.descricoes[0] && (
                    <p className="text-sm mb-2 text-muted-foreground line-clamp-2">
                      {tarefa.descricoes[0].conteudo}
                    </p>
                  )}
                  
                  {tarefa.processo_id && (
                    <Badge variant="outline" className="mb-2">
                      Processo #{tarefa.processo_id}
                    </Badge>
                  )}
                  
                  {tarefa.atribuicoes && tarefa.atribuicoes.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {tarefa.atribuicoes.map((atribuicao: any, index: number) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {atribuicao.usuario?.nome_completo || `Usuário #${atribuicao.usuario_id}`}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex justify-between mt-4">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleOpenTarefaDialog(tarefa)}
                    >
                      Editar
                    </Button>
                    
                    {tarefa.status !== "tarefa_finalizada" && (
                      <Button 
                        variant="default" 
                        size="sm"
                        onClick={() => concluirTarefaMutation.mutate(tarefa.id)}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Concluir
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>

      <Dialog open={openTarefaDialog} onOpenChange={setOpenTarefaDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "create" ? "Nova Tarefa de Equipe" : "Editar Tarefa de Equipe"}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === "create" 
                ? "Crie uma nova tarefa para a equipe com as informações abaixo." 
                : "Edite as informações da tarefa de equipe selecionada."}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="titulo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título</FormLabel>
                    <FormControl>
                      <Input placeholder="Título da tarefa" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="data_inicio"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Data de Início</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "dd/MM/yyyy", { locale: ptBR })
                              ) : (
                                <span>Selecione uma data</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            locale={ptBR}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="data_fim"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Data de Conclusão</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "dd/MM/yyyy", { locale: ptBR })
                              ) : (
                                <span>Selecione uma data</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            locale={ptBR}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="prioridade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prioridade</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a prioridade" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="super_urgente">Super Urgente</SelectItem>
                          <SelectItem value="urgente">Urgente</SelectItem>
                          <SelectItem value="moderado">Moderado</SelectItem>
                          <SelectItem value="leve">Leve</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="processo_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Processo (Opcional)</FormLabel>
                      <Select 
                        onValueChange={(value) => field.onChange(parseInt(value))} 
                        defaultValue={field.value?.toString()}
                        value={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um processo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {processos?.map((processo: any) => (
                            <SelectItem key={processo.id} value={processo.id.toString()}>
                              {processo.numero_processo || `Processo #${processo.id}`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Associe esta tarefa a um processo existente (opcional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="usuario_ids"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Atribuir para:</FormLabel>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {usuarios?.map((usuario: any) => (
                        <div key={usuario.id} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`user-${usuario.id}`}
                            className="h-4 w-4 border-gray-300 rounded focus:ring-accent"
                            value={usuario.id}
                            checked={field.value?.includes(usuario.id)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              const value = parseInt(e.target.value);
                              
                              if (checked) {
                                field.onChange([...field.value, value]);
                              } else {
                                field.onChange(field.value.filter((id: number) => id !== value));
                              }
                            }}
                          />
                          <label 
                            htmlFor={`user-${usuario.id}`}
                            className="text-sm font-medium ml-2 text-gray-900"
                          >
                            {usuario.nome_completo || usuario.username}
                          </label>
                        </div>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="descricao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Descreva detalhes sobre a tarefa" 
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
                name="observacoes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observações (Opcional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Observações adicionais sobre a tarefa" 
                        className="min-h-[80px]" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpenTarefaDialog(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createTarefaMutation.isPending || updateTarefaMutation.isPending}>
                  {createTarefaMutation.isPending || updateTarefaMutation.isPending ? (
                    <>
                      <span className="animate-spin mr-2">◌</span>
                      Salvando...
                    </>
                  ) : (
                    dialogMode === "create" ? "Criar Tarefa" : "Salvar Alterações"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Componente para as tarefas atrasadas
const TarefasAtrasadas = () => {
  const { toast } = useToast();
  const { sidebarOpen } = useSidebar();
  const { user } = useAuth();
  
  // Consulta para buscar tarefas atrasadas
  const { data: tarefas, isLoading } = useQuery({
    queryKey: ["/api/tarefas/atrasadas"],
    queryFn: async () => {
      const response = await fetch(`/api/tarefas/atrasadas`);
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas atrasadas");
      }
      return response.json();
    },
  });

  // Mutation para concluir tarefa
  const concluirTarefaMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("PATCH", `/api/tarefas/${id}`, { 
        status: "tarefa_finalizada" 
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tarefa concluída",
        description: "A tarefa foi marcada como concluída.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas/atrasadas"] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao concluir tarefa",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getPrioridadeColor = (prioridade: string) => {
    switch (prioridade) {
      case "super_urgente":
        return "bg-purple-600";
      case "urgente":
        return "bg-red-500";
      case "moderado":
        return "bg-yellow-500";
      case "leve":
        return "bg-green-500";
      default:
        return "bg-blue-500";
    }
  };

  const getTipoTarefa = (tipo: string) => {
    return tipo === "individual" ? "Individual" : "Equipe";
  };
  
  const calcularDiasAtraso = (dataFim: string) => {
    const hoje = new Date();
    const data = new Date(dataFim);
    const diferenca = hoje.getTime() - data.getTime();
    return Math.ceil(diferenca / (1000 * 3600 * 24));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-2">
        <h2 className="text-2xl font-bold">Tarefas Atrasadas</h2>
      </div>

      <ScrollArea className={cn(
        "h-[calc(100vh-400px)] pb-4",
        sidebarOpen ? "" : "lg:h-[calc(100vh-300px)]"
      )}>
        {isLoading ? (
          <div className="flex justify-center p-8">
            <div className="animate-spin h-8 w-8 border-t-2 border-accent rounded-full"></div>
          </div>
        ) : !tarefas || tarefas.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <div className="rounded-full bg-muted p-3 mb-4">
              <Check className="h-6 w-6 text-green-500" />
            </div>
            <h3 className="font-medium text-lg">Nenhuma tarefa atrasada!</h3>
            <p className="text-muted-foreground mt-2">
              Todas as tarefas estão em dia. Continue assim!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {tarefas.map((tarefa: any) => (
              <Card key={tarefa.id} className="overflow-hidden border-red-200">
                <CardHeader className="p-4 pb-2 bg-red-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge variant="destructive">
                        {calcularDiasAtraso(tarefa.data_fim)} dias de atraso
                      </Badge>
                    </div>
                    <div 
                      className={cn(
                        "w-3 h-3 rounded-full", 
                        getPrioridadeColor(tarefa.prioridade)
                      )} 
                    />
                  </div>
                  <CardTitle className="text-lg mt-2">{tarefa.titulo}</CardTitle>
                  <CardDescription className="text-xs">
                    {format(new Date(tarefa.data_inicio), "dd/MM/yyyy")} - {format(new Date(tarefa.data_fim), "dd/MM/yyyy")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                  <Badge variant="outline" className="mb-2">
                    {getTipoTarefa(tarefa.tipo)}
                  </Badge>
                  
                  {tarefa.descricoes && tarefa.descricoes[0] && (
                    <p className="text-sm mb-2 text-muted-foreground line-clamp-2">
                      {tarefa.descricoes[0].conteudo}
                    </p>
                  )}
                  
                  {tarefa.processo_id && (
                    <Badge variant="outline" className="mb-2 ml-2">
                      Processo #{tarefa.processo_id}
                    </Badge>
                  )}
                  
                  {tarefa.tipo === "equipe" && tarefa.atribuicoes && tarefa.atribuicoes.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3 mt-2">
                      <span className="text-xs text-muted-foreground mr-1">Atribuída a:</span>
                      {tarefa.atribuicoes.map((atribuicao: any, index: number) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {atribuicao.usuario?.nome_completo || `Usuário #${atribuicao.usuario_id}`}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex justify-end mt-4">
                    <Button 
                      variant="default" 
                      size="sm"
                      onClick={() => concluirTarefaMutation.mutate(tarefa.id)}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Marcar como Concluída
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};

// Componente para as tarefas concluídas
const TarefasConcluidas = () => {
  const { sidebarOpen } = useSidebar();
  const { user } = useAuth();
  
  // Consulta para buscar tarefas concluídas
  const { data: tarefas, isLoading } = useQuery({
    queryKey: ["/api/tarefas/concluidas"],
    queryFn: async () => {
      const response = await fetch(`/api/tarefas/concluidas`);
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas concluídas");
      }
      return response.json();
    },
  });

  const getPrioridadeColor = (prioridade: string) => {
    switch (prioridade) {
      case "super_urgente":
        return "bg-purple-600";
      case "urgente":
        return "bg-red-500";
      case "moderado":
        return "bg-yellow-500";
      case "leve":
        return "bg-green-500";
      default:
        return "bg-blue-500";
    }
  };

  const getTipoTarefa = (tipo: string) => {
    return tipo === "individual" ? "Individual" : "Equipe";
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-2">
        <h2 className="text-2xl font-bold">Tarefas Concluídas</h2>
      </div>

      <ScrollArea className={cn(
        "h-[calc(100vh-400px)] pb-4",
        sidebarOpen ? "" : "lg:h-[calc(100vh-300px)]"
      )}>
        {isLoading ? (
          <div className="flex justify-center p-8">
            <div className="animate-spin h-8 w-8 border-t-2 border-accent rounded-full"></div>
          </div>
        ) : !tarefas || tarefas.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <div className="rounded-full bg-muted p-3 mb-4">
              <X className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-lg">Nenhuma tarefa concluída</h3>
            <p className="text-muted-foreground mt-2">
              Ainda não há tarefas concluídas para exibir.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {tarefas.map((tarefa: any) => (
              <Card key={tarefa.id} className="overflow-hidden border-green-200 opacity-80">
                <CardHeader className="p-4 pb-2 bg-green-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Check className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-green-600">Concluída</span>
                    </div>
                    <div 
                      className={cn(
                        "w-3 h-3 rounded-full", 
                        getPrioridadeColor(tarefa.prioridade)
                      )} 
                    />
                  </div>
                  <CardTitle className="text-lg mt-2">{tarefa.titulo}</CardTitle>
                  <CardDescription className="text-xs">
                    {format(new Date(tarefa.data_inicio), "dd/MM/yyyy")} - {format(new Date(tarefa.data_fim), "dd/MM/yyyy")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                  <Badge variant="outline" className="mb-2">
                    {getTipoTarefa(tarefa.tipo)}
                  </Badge>
                  
                  {tarefa.descricoes && tarefa.descricoes[0] && (
                    <p className="text-sm mb-2 text-muted-foreground line-clamp-2">
                      {tarefa.descricoes[0].conteudo}
                    </p>
                  )}
                  
                  {tarefa.processo_id && (
                    <Badge variant="outline" className="mb-2 ml-2">
                      Processo #{tarefa.processo_id}
                    </Badge>
                  )}
                  
                  {tarefa.tipo === "equipe" && tarefa.atribuicoes && tarefa.atribuicoes.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3 mt-2">
                      <span className="text-xs text-muted-foreground mr-1">Atribuída a:</span>
                      {tarefa.atribuicoes.map((atribuicao: any, index: number) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {atribuicao.usuario?.nome_completo || `Usuário #${atribuicao.usuario_id}`}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};

export default function TarefasPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [openDialog, setOpenDialog] = useState(false);
  
  // Consultas para buscar tarefas
  const { data: tarefasIndividuais = [] } = useQuery({
    queryKey: ["/api/tarefas", "individual"],
    queryFn: async () => {
      const response = await fetch(`/api/tarefas?tipo=individual`);
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas individuais");
      }
      return response.json();
    },
  });

  const { data: tarefasEquipe = [] } = useQuery({
    queryKey: ["/api/tarefas", "equipe"],
    queryFn: async () => {
      const response = await fetch(`/api/tarefas?tipo=equipe`);
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas em equipe");
      }
      return response.json();
    },
  });

  const { data: tarefasAtrasadas = [] } = useQuery({
    queryKey: ["/api/tarefas", "atrasadas"],
    queryFn: async () => {
      const response = await fetch(`/api/tarefas?atrasadas=true`);
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas atrasadas");
      }
      return response.json();
    },
  });

  const { data: tarefasFinalizadas = [] } = useQuery({
    queryKey: ["/api/tarefas", "finalizadas"],
    queryFn: async () => {
      const response = await fetch(`/api/tarefas?status=tarefa_finalizada`);
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas finalizadas");
      }
      return response.json();
    },
  });
  
  // Consulta para buscar usuários para o select
  const { data: usuarios = [] } = useQuery({
    queryKey: ["/api/usuarios"],
    queryFn: async () => {
      const response = await fetch("/api/usuarios");
      if (!response.ok) {
        throw new Error("Erro ao carregar usuários");
      }
      return response.json();
    },
  });
  
  // Consulta para buscar processos para o select
  const { data: processos = [] } = useQuery({
    queryKey: ["/api/processos"],
    queryFn: async () => {
      const response = await fetch("/api/processos");
      if (!response.ok) {
        throw new Error("Erro ao carregar processos");
      }
      return response.json();
    },
  });
  
  // Mutation para criar nova tarefa
  const createTarefaMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/tarefas", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tarefa criada com sucesso",
        description: "A tarefa foi adicionada e os usuários serão notificados.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
      setOpenDialog(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao criar tarefa",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Formulário para criação de tarefas
  const form = useForm({
    resolver: zodResolver(
      z.object({
        titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
        data_inicio: z.date({ required_error: "Selecione a data de início" }),
        data_fim: z.date({ required_error: "Selecione a data limite" }),
        prioridade: z.enum(["urgente", "moderado", "leve"]),
        processo_id: z.number().optional(),
        descricao: z.string().min(5, "A descrição deve ter pelo menos 5 caracteres"),
        observacoes: z.string().optional(),
        usuarios: z.string().optional(),
      })
    ),
    defaultValues: {
      titulo: "",
      prioridade: "moderado" as const,
      descricao: "",
      observacoes: "",
    },
  });
  
  // Função para lidar com o envio do formulário
  const onSubmit = (data: any) => {
    createTarefaMutation.mutate({
      titulo: data.titulo,
      data_inicio: format(data.data_inicio, 'yyyy-MM-dd'),
      data_limite: format(data.data_fim, 'yyyy-MM-dd'),
      tipo_tarefa: "individual",
      status: data.prioridade, // Em nosso modelo, a prioridade é o status
      processo_id: data.processo_id,
      criado_por: user?.id,
      descricoes: [
        {
          descricao: data.descricao,
        }
      ],
      observacoes: data.observacoes,
    });
  };

  // Total de todas as tarefas
  const totalTarefas = [
    ...(tarefasIndividuais || []), 
    ...(tarefasEquipe || []), 
    ...(tarefasAtrasadas || []), 
    ...(tarefasFinalizadas || [])
  ].filter((tarefa, index, self) => 
    index === self.findIndex((t) => t.id === tarefa.id)
  ).length;
  
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 overflow-y-auto">
        <main className="container mx-auto py-6 px-4 md:px-6">
          <h1 className="text-3xl font-bold mb-2">Tarefas</h1>
          <p className="text-muted-foreground mb-6">
            Gerenciamento de tarefas individuais e em equipe
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            {/* Total de Tarefas */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Total de Tarefas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{totalTarefas}</div>
                <p className="text-muted-foreground text-sm">Todas as tarefas</p>
              </CardContent>
            </Card>
            
            {/* Tarefas Individuais */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Tarefas Individuais</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{tarefasIndividuais?.length || 0}</div>
                <p className="text-muted-foreground text-sm">Suas tarefas pessoais</p>
              </CardContent>
            </Card>
            
            {/* Tarefas em Equipe */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Tarefas em Equipe</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{tarefasEquipe?.length || 0}</div>
                <p className="text-muted-foreground text-sm">Tarefas compartilhadas</p>
              </CardContent>
            </Card>
            
            {/* Tarefas Atrasadas */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Tarefas Atrasadas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-500">{tarefasAtrasadas?.length || 0}</div>
                <p className="text-muted-foreground text-sm">Prazo ultrapassado</p>
              </CardContent>
            </Card>
            
            {/* Tarefas Finalizadas */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Tarefas Finalizadas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-500">{tarefasFinalizadas?.length || 0}</div>
                <p className="text-muted-foreground text-sm">Concluídas com sucesso</p>
              </CardContent>
            </Card>
          </div>
          
          <Tabs defaultValue="individuais" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-2">
              <TabsTrigger value="individuais" className="text-base py-3">Tarefas Individuais</TabsTrigger>
              <TabsTrigger value="equipe" className="text-base py-3">Tarefas em Equipe</TabsTrigger>
              <TabsTrigger value="atrasadas" className="text-base py-3">Tarefas Fora do Prazo</TabsTrigger>
              <TabsTrigger value="finalizadas" className="text-base py-3">Tarefas Finalizadas</TabsTrigger>
            </TabsList>
            
            <div className="relative">
              <div className="absolute top-0 right-0">
                <Dialog open={openDialog} onOpenChange={setOpenDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary text-white rounded-md">
                      + Nova Tarefa
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl">
                    <DialogHeader>
                      <DialogTitle>Nova Tarefa</DialogTitle>
                      <DialogDescription>
                        Preencha os campos abaixo para criar uma nova tarefa.
                      </DialogDescription>
                    </DialogHeader>
                    
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            {/* Título da Tarefa */}
                            <FormField
                              control={form.control}
                              name="titulo"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Título da Tarefa</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Digite o título da tarefa" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            {/* Lista de Usuários */}
                            <FormField
                              control={form.control}
                              name="usuarios"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Atribuir Usuário</FormLabel>
                                  <FormControl>
                                    <Select 
                                      onValueChange={field.onChange}
                                      value={field.value}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Selecione o usuário" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {usuarios?.map((usuario) => (
                                          <SelectItem key={usuario.id} value={String(usuario.id)}>
                                            {usuario.nome_completo || usuario.username}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            {/* Prioridade da Tarefa */}
                            <FormField
                              control={form.control}
                              name="prioridade"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Prioridade</FormLabel>
                                  <FormControl>
                                    <Select 
                                      onValueChange={field.onChange}
                                      value={field.value}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Selecione a prioridade" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="urgente">Urgente</SelectItem>
                                        <SelectItem value="moderado">Moderado</SelectItem>
                                        <SelectItem value="leve">Leve</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            {/* Processo */}
                            <FormField
                              control={form.control}
                              name="processo_id"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Processo</FormLabel>
                                  <FormControl>
                                    <Select 
                                      onValueChange={(value) => field.onChange(Number(value))}
                                      value={field.value ? String(field.value) : undefined}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Selecione o processo" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {processos?.map((processo) => (
                                          <SelectItem key={processo.id} value={String(processo.id)}>
                                            {processo.numero_processo || processo.numero_cnj || `Processo #${processo.id}`}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          
                          <div className="space-y-4">
                            {/* Data de Início */}
                            <FormField
                              control={form.control}
                              name="data_inicio"
                              render={({ field }) => (
                                <FormItem className="flex flex-col">
                                  <FormLabel>Data de Início</FormLabel>
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <FormControl>
                                        <Button
                                          variant={"outline"}
                                          className={cn(
                                            "w-full pl-3 text-left font-normal",
                                            !field.value && "text-muted-foreground"
                                          )}
                                        >
                                          {field.value ? (
                                            format(field.value, "PPP", {
                                              locale: ptBR,
                                            })
                                          ) : (
                                            <span>Selecione a data de início</span>
                                          )}
                                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                      </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                      <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        initialFocus
                                        locale={ptBR}
                                      />
                                    </PopoverContent>
                                  </Popover>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            {/* Data Limite */}
                            <FormField
                              control={form.control}
                              name="data_fim"
                              render={({ field }) => (
                                <FormItem className="flex flex-col">
                                  <FormLabel>Data Limite</FormLabel>
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <FormControl>
                                        <Button
                                          variant={"outline"}
                                          className={cn(
                                            "w-full pl-3 text-left font-normal",
                                            !field.value && "text-muted-foreground"
                                          )}
                                        >
                                          {field.value ? (
                                            format(field.value, "PPP", {
                                              locale: ptBR,
                                            })
                                          ) : (
                                            <span>Selecione a data limite</span>
                                          )}
                                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                      </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                      <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        initialFocus
                                        locale={ptBR}
                                      />
                                    </PopoverContent>
                                  </Popover>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            {/* Descrição da Tarefa */}
                            <FormField
                              control={form.control}
                              name="descricao"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Descrição da Tarefa</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                      placeholder="Descreva a tarefa em detalhes" 
                                      {...field} 
                                      className="min-h-24"
                                    />
                                  </FormControl>
                                  <FormDescription>
                                    Você pode adicionar múltiplas descrições depois de criar a tarefa.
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
                                      placeholder="Observações adicionais sobre a tarefa" 
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        <DialogFooter>
                          <Button type="submit" className="w-full md:w-auto">
                            Criar Tarefa Individual
                          </Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            
              <TabsContent value="individuais" className="mt-2">
                {tarefasIndividuais && tarefasIndividuais.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tarefasIndividuais.map((tarefa) => (
                      <Card key={tarefa.id} className="overflow-hidden">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg">{tarefa.titulo}</CardTitle>
                          <CardDescription>
                            Data Limite: {format(new Date(tarefa.data_limite), 'dd/MM/yyyy')}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="pb-2">
                          <p className="text-sm">
                            {tarefa.descricoes && tarefa.descricoes.length > 0 ? 
                              tarefa.descricoes[0].descricao : 
                              "Sem descrição disponível"}
                          </p>
                          {tarefa.observacoes && (
                            <div className="mt-2">
                              <p className="text-xs text-muted-foreground">Observações:</p>
                              <p className="text-sm">{tarefa.observacoes}</p>
                            </div>
                          )}
                        </CardContent>
                        <CardFooter className="flex justify-between items-center">
                          <Badge 
                            variant={
                              tarefa.status === 'urgente' ? 'destructive' : 
                              tarefa.status === 'moderado' ? 'default' : 
                              'secondary'
                            }
                          >
                            {tarefa.status === 'urgente' ? 'Urgente' : 
                             tarefa.status === 'moderado' ? 'Moderado' : 
                             tarefa.status === 'leve' ? 'Leve' : 
                             tarefa.status}
                          </Badge>
                          <div className="flex space-x-2">
                            <Button variant="outline" size="sm">
                              <Check className="h-4 w-4 mr-1" /> Concluir
                            </Button>
                          </div>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="rounded-full bg-muted p-3 mb-4">
                      <PlusCircle className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">Nenhuma tarefa encontrada</h3>
                    <p className="text-muted-foreground max-w-md mb-6">
                      Você não tem tarefas individuais. Clique no botão "Nova Tarefa" para criar.
                    </p>
                  </div>
                )}
              </TabsContent>
              <TabsContent value="equipe">
                <TarefasEquipe />
              </TabsContent>
              <TabsContent value="atrasadas">
                <TarefasAtrasadas />
              </TabsContent>
              <TabsContent value="finalizadas">
                <TarefasConcluidas />
              </TabsContent>
            </div>
          </Tabs>
        </main>
      </div>
    </div>
  );
}