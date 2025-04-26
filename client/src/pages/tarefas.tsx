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
import { queryClient, apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, Plus, Trash, PlusCircle, Check, AlertCircle, Clock, X, Eye, Edit } from "lucide-react";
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

// Componente para tarefas em equipe
const TarefasEquipe = ({ 
  tarefas, 
  processos, 
  finalizarTarefa, 
  openDialogEquipe, 
  setOpenDialogEquipe, 
  user 
}) => {
  return (
    <div className="pt-4">
      {!tarefas || tarefas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="rounded-full bg-muted p-3 mb-4">
            <PlusCircle className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">Nenhuma tarefa em equipe</h3>
          <p className="text-muted-foreground max-w-md mb-6">
            Você não tem tarefas compartilhadas com sua equipe. Clique no botão "Nova Tarefa em Equipe" para criar.
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-w-full">
          {tarefas.map((tarefa) => (
            <Card key={tarefa.id} className="w-full overflow-hidden shadow-sm">
              <div className="flex flex-col md:flex-row">
                <div className="md:w-3/4 p-4">
                  <div className="flex items-center mb-2">
                    <h3 className="text-xl font-semibold mr-3">{tarefa.titulo}</h3>
                    <Badge 
                      variant={
                        tarefa.status === 'urgente' ? 'destructive' : 
                        tarefa.status === 'moderado' ? 'default' : 
                        'secondary'
                      }
                      className="ml-2"
                    >
                      {tarefa.status === 'urgente' ? 'Urgente' : 
                       tarefa.status === 'moderado' ? 'Moderado' : 
                       tarefa.status === 'leve' ? 'Leve' : 
                       tarefa.status}
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-muted-foreground mb-2">
                    <span className="font-medium">Data Limite:</span> {tarefa.data_limite ? format(new Date(tarefa.data_limite), 'dd/MM/yyyy') : 'Não definida'}
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-base">
                      {tarefa.descricoes && tarefa.descricoes.length > 0 ? 
                        tarefa.descricoes[0].descricao : 
                        "Sem descrição disponível"}
                    </p>
                  </div>
                  
                  {tarefa.observacoes && (
                    <div className="bg-muted p-3 rounded-md mt-2">
                      <p className="font-medium text-sm">Observações:</p>
                      <p className="text-sm">{tarefa.observacoes}</p>
                    </div>
                  )}
                  
                  {tarefa.atribuicoes && tarefa.atribuicoes.length > 0 && (
                    <div className="mt-3">
                      <span className="text-sm font-medium">Atribuída a:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {tarefa.atribuicoes.map((atribuicao) => (
                          <Badge key={atribuicao.id} variant="outline" className="text-xs">
                            {atribuicao.usuario.nome_completo || atribuicao.usuario.username}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {tarefa.processo_id && (
                    <div className="mt-2">
                      <span className="text-sm font-medium">Processo:</span>
                      <Badge variant="outline" className="ml-2">
                        #{tarefa.processo_id}
                      </Badge>
                    </div>
                  )}
                </div>
                
                <div className="md:w-1/4 p-4 bg-muted/20 flex flex-col justify-center border-t md:border-t-0 md:border-l">
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      <Eye className="h-4 w-4 mr-2" /> Visualizar
                    </Button>
                    
                    {user?.papel === 'administrador' && (
                      <Button variant="outline" size="sm" className="w-full justify-start">
                        <Edit className="h-4 w-4 mr-2" /> Editar
                      </Button>
                    )}
                    
                    <Button 
                      variant="default" 
                      size="sm" 
                      className="w-full justify-start"
                      onClick={() => finalizarTarefa(tarefa.id)}
                    >
                      <Check className="h-4 w-4 mr-2" /> Finalizar Tarefa
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// Componente para tarefas atrasadas
const TarefasAtrasadas = ({ tarefas = [], finalizarTarefa, user }) => {
  return (
    <div className="pt-4">
      {!tarefas || tarefas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="rounded-full bg-muted p-3 mb-4">
            <Clock className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">Nenhuma tarefa atrasada</h3>
          <p className="text-muted-foreground max-w-md mb-6">
            Parabéns! Você não tem tarefas com prazo vencido.
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-w-full">
          {tarefas.map((tarefa) => (
            <Card key={tarefa.id} className="w-full overflow-hidden shadow-sm border-red-300">
              <div className="flex flex-col md:flex-row">
                <div className="md:w-3/4 p-4">
                  <div className="flex items-center mb-2">
                    <h3 className="text-xl font-semibold mr-3">{tarefa.titulo}</h3>
                    <Badge 
                      variant="destructive"
                      className="ml-2"
                    >
                      ATRASADA
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-red-500 mb-2">
                    <span className="font-medium">Prazo Vencido:</span> {tarefa.data_limite ? format(new Date(tarefa.data_limite), 'dd/MM/yyyy') : 'Não definida'}
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-base">
                      {tarefa.descricoes && tarefa.descricoes.length > 0 ? 
                        tarefa.descricoes[0].descricao : 
                        "Sem descrição disponível"}
                    </p>
                  </div>
                  
                  {tarefa.observacoes && (
                    <div className="bg-muted p-3 rounded-md mt-2">
                      <p className="font-medium text-sm">Observações:</p>
                      <p className="text-sm">{tarefa.observacoes}</p>
                    </div>
                  )}
                  
                  {tarefa.atribuicoes && tarefa.atribuicoes.length > 0 && (
                    <div className="mt-3">
                      <span className="text-sm font-medium">Atribuída a:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {tarefa.atribuicoes.map((atribuicao) => (
                          <Badge key={atribuicao.id} variant="outline" className="text-xs">
                            {atribuicao.usuario.nome_completo || atribuicao.usuario.username}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {tarefa.processo_id && (
                    <div className="mt-2">
                      <span className="text-sm font-medium">Processo:</span>
                      <Badge variant="outline" className="ml-2">
                        #{tarefa.processo_id}
                      </Badge>
                    </div>
                  )}
                </div>
                
                <div className="md:w-1/4 p-4 bg-muted/20 flex flex-col justify-center border-t md:border-t-0 md:border-l">
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      <Eye className="h-4 w-4 mr-2" /> Visualizar
                    </Button>
                    
                    {user?.papel === 'administrador' && (
                      <Button variant="outline" size="sm" className="w-full justify-start">
                        <Edit className="h-4 w-4 mr-2" /> Editar
                      </Button>
                    )}
                    
                    <Button 
                      variant="default" 
                      size="sm" 
                      className="w-full justify-start"
                      onClick={() => finalizarTarefa(tarefa.id)}
                    >
                      <Check className="h-4 w-4 mr-2" /> Finalizar Tarefa
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// Componente para tarefas concluídas
const TarefasConcluidas = ({ tarefas = [], user }) => {
  return (
    <div className="pt-4">
      {!tarefas || tarefas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="rounded-full bg-muted p-3 mb-4">
            <Check className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">Nenhuma tarefa concluída</h3>
          <p className="text-muted-foreground max-w-md mb-6">
            Você ainda não concluiu nenhuma tarefa.
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-w-full">
          {tarefas.map((tarefa) => (
            <Card key={tarefa.id} className="w-full overflow-hidden shadow-sm border-green-300">
              <div className="flex flex-col md:flex-row">
                <div className="md:w-3/4 p-4">
                  <div className="flex items-center mb-2">
                    <h3 className="text-xl font-semibold mr-3">{tarefa.titulo}</h3>
                    <Badge 
                      variant="outline"
                      className="ml-2 bg-green-100 text-green-800 border-green-300"
                    >
                      CONCLUÍDA
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-muted-foreground mb-2">
                    <span className="font-medium">Data Limite:</span> {tarefa.data_limite ? format(new Date(tarefa.data_limite), 'dd/MM/yyyy') : 'Não definida'}
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-base">
                      {tarefa.descricoes && tarefa.descricoes.length > 0 ? 
                        tarefa.descricoes[0].descricao : 
                        "Sem descrição disponível"}
                    </p>
                  </div>
                  
                  {tarefa.observacoes && (
                    <div className="bg-muted p-3 rounded-md mt-2">
                      <p className="font-medium text-sm">Observações:</p>
                      <p className="text-sm">{tarefa.observacoes}</p>
                    </div>
                  )}
                  
                  {tarefa.atribuicoes && tarefa.atribuicoes.length > 0 && (
                    <div className="mt-3">
                      <span className="text-sm font-medium">Atribuída a:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {tarefa.atribuicoes.map((atribuicao) => (
                          <Badge key={atribuicao.id} variant="outline" className="text-xs">
                            {atribuicao.usuario.nome_completo || atribuicao.usuario.username}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {tarefa.processo_id && (
                    <div className="mt-2">
                      <span className="text-sm font-medium">Processo:</span>
                      <Badge variant="outline" className="ml-2">
                        #{tarefa.processo_id}
                      </Badge>
                    </div>
                  )}
                </div>
                
                <div className="md:w-1/4 p-4 bg-muted/20 flex flex-col justify-center border-t md:border-t-0 md:border-l">
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      <Eye className="h-4 w-4 mr-2" /> Visualizar
                    </Button>
                    
                    {user?.papel === 'administrador' && (
                      <Button variant="outline" size="sm" className="w-full justify-start">
                        <Edit className="h-4 w-4 mr-2" /> Editar
                      </Button>
                    )}
                    
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      className="w-full justify-start"
                      disabled
                    >
                      <Check className="h-4 w-4 mr-2" /> Tarefa Finalizada
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default function TarefasPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [openDialog, setOpenDialog] = useState(false);
  const [openDialogEquipe, setOpenDialogEquipe] = useState(false);
  const [descricoesTarefa, setDescricoesTarefa] = useState<{ id: number; texto: string }[]>([
    { id: 1, texto: "" }
  ]);
  
  // Queries para buscar tarefas
  const { data: tarefasIndividuais } = useQuery({
    queryKey: ["/api/tarefas", "individual"],
    queryFn: async () => {
      const response = await fetch("/api/tarefas?tipo=individual");
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas individuais");
      }
      return response.json();
    },
  });
  
  const { data: tarefasEquipe } = useQuery({
    queryKey: ["/api/tarefas", "equipe"],
    queryFn: async () => {
      const response = await fetch("/api/tarefas?tipo=equipe");
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas em equipe");
      }
      return response.json();
    },
  });
  
  const { data: tarefasAtrasadas } = useQuery({
    queryKey: ["/api/tarefas", "atrasadas"],
    queryFn: async () => {
      // Vamos buscar todas as tarefas e filtrar localmente, já que "atrasada" não é um valor do enum
      const response = await fetch("/api/tarefas");
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas atrasadas");
      }
      const tarefas = await response.json();
      const dataAtual = new Date();
      
      // Filtra tarefas com data_limite anterior à data atual e que não estejam finalizadas
      return tarefas.filter(tarefa => 
        tarefa.data_limite && 
        new Date(tarefa.data_limite) < dataAtual && 
        tarefa.status !== "tarefa_finalizada"
      );
    },
  });
  
  const { data: tarefasFinalizadas } = useQuery({
    queryKey: ["/api/tarefas", "finalizadas"],
    queryFn: async () => {
      const response = await fetch("/api/tarefas?status=tarefa_finalizada");
      if (!response.ok) {
        throw new Error("Erro ao carregar tarefas finalizadas");
      }
      return response.json();
    },
  });
  
  // Consulta para buscar usuários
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
  
  // Consulta para buscar processos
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
      setOpenDialog(false);
      setOpenDialogEquipe(false);
      setDescricoesTarefa([{ id: 1, texto: "" }]);
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao criar tarefa",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Mutation para finalizar tarefa
  const finalizarTarefaMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("PATCH", `/api/tarefas/${id}`, { 
        status: "tarefa_finalizada" 
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tarefa finalizada",
        description: "A tarefa foi marcada como concluída.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao finalizar tarefa",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Formulário para criar tarefa individual
  const form = useForm({
    resolver: zodResolver(
      z.object({
        titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
        prioridade: z.string(),
        descricao: z.string().min(5, "A descrição deve ter pelo menos 5 caracteres"),
        observacoes: z.string().optional(),
        processo_id: z.number().optional(),
        usuario_id: z.string().optional(),
      })
    ),
    defaultValues: {
      titulo: "",
      prioridade: "moderado",
      descricao: "",
      observacoes: "",
      usuario_id: user?.id?.toString(),
    },
  });
  
  // Formulário para criar tarefa em equipe
  const formEquipe = useForm({
    resolver: zodResolver(
      z.object({
        titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
        prioridade: z.string(),
        observacoes: z.string().optional(),
        data_inicio: z.date({ required_error: "Data de início é obrigatória" }),
        data_limite: z.date({ required_error: "Data limite é obrigatória" }),
        processo_id: z.number().optional(),
        usuarios: z.array(z.string()).min(1, "Selecione pelo menos um usuário"),
      })
    ),
    defaultValues: {
      titulo: "",
      prioridade: "moderado",
      observacoes: "",
      usuarios: [],
    },
  });

  // Função para adicionar nova descrição de tarefa
  const adicionarDescricao = () => {
    setDescricoesTarefa(prev => [
      ...prev, 
      { id: Math.max(...prev.map(p => p.id), 0) + 1, texto: "" }
    ]);
  };

  // Função para remover descrição de tarefa
  const removerDescricao = (id: number) => {
    if (descricoesTarefa.length > 1) {
      setDescricoesTarefa(prev => prev.filter(p => p.id !== id));
    }
  };

  // Função para atualizar descrição de tarefa
  const atualizarDescricao = (id: number, texto: string) => {
    setDescricoesTarefa(prev => 
      prev.map(p => p.id === id ? { ...p, texto } : p)
    );
  };
  
  // Função para submeter o formulário de tarefa individual
  const onSubmit = (data: any) => {
    createTarefaMutation.mutate({
      titulo: data.titulo,
      data_inicio: new Date(),
      data_limite: new Date(new Date().setDate(new Date().getDate() + 7)),
      tipo_tarefa: "individual",
      status: data.prioridade, // Em nosso modelo, a prioridade é o status
      processo_id: data.processo_id,
      criado_por: user?.id,
      atribuicoes: [
        { 
          usuario_id: Number(data.usuario_id) 
        }
      ],
      descricoes: [
        {
          descricao: data.descricao,
        }
      ],
      observacoes: data.observacoes,
    });
  };

  // Função para submeter o formulário de tarefa em equipe
  const onSubmitEquipe = (data: any) => {
    const descricoes = descricoesTarefa
      .filter(d => d.texto.trim() !== "")
      .map(d => ({ descricao: d.texto }));
    
    if (descricoes.length === 0) {
      toast({
        title: "Erro ao criar tarefa",
        description: "Adicione pelo menos uma descrição de tarefa",
        variant: "destructive",
      });
      return;
    }

    console.log("Dados do formulário:", {
      ...data,
      data_inicio: data.data_inicio ? new Date(data.data_inicio) : new Date(),
      data_limite: data.data_limite ? new Date(data.data_limite) : null
    });

    // Garante que as datas sejam objetos Date válidos e estejam no formato esperado pelo backend
    createTarefaMutation.mutate({
      titulo: data.titulo,
      data_inicio: data.data_inicio 
        ? format(new Date(data.data_inicio), 'yyyy-MM-dd') 
        : format(new Date(), 'yyyy-MM-dd'),
      data_limite: data.data_limite 
        ? format(new Date(data.data_limite), 'yyyy-MM-dd')
        : format(new Date(new Date().setDate(new Date().getDate() + 7)), 'yyyy-MM-dd'),
      tipo_tarefa: "equipe",
      status: data.prioridade,
      processo_id: data.processo_id || null,
      criado_por: user?.id,
      atribuicoes: data.usuarios && data.usuarios.length > 0 
        ? data.usuarios.map((usuarioId: string) => ({ usuario_id: Number(usuarioId) }))
        : [{ usuario_id: Number(user?.id) }], // Atribui ao usuário atual se nenhum for selecionado
      descricoes,
      observacoes: data.observacoes || "",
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
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Tarefas</h1>
              <p className="text-muted-foreground">
                Gerenciamento de tarefas individuais e em equipe
              </p>
            </div>
            <div className="flex gap-3">
              <Dialog open={openDialogEquipe} onOpenChange={setOpenDialogEquipe}>
                <DialogTrigger asChild>
                  <Button size="lg" className="bg-primary text-white rounded-md">
                    + Nova Tarefa em Equipe
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Nova Tarefa em Equipe</DialogTitle>
                    <DialogDescription>
                      Preencha os campos abaixo para criar uma nova tarefa em equipe.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <Form {...formEquipe}>
                    <form onSubmit={formEquipe.handleSubmit(onSubmitEquipe)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          {/* Título da Tarefa */}
                          <FormField
                            control={formEquipe.control}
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
                            control={formEquipe.control}
                            name="usuarios"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Atribuir Usuários</FormLabel>
                                <FormDescription>
                                  Selecione os usuários que trabalharão nesta tarefa
                                </FormDescription>
                                <div className="h-40 overflow-auto border rounded-md p-2">
                                  {usuarios?.map((usuario) => (
                                    <div key={usuario.id} className="flex items-center space-x-2 my-2">
                                      <input
                                        type="checkbox"
                                        id={`user-${usuario.id}`}
                                        value={usuario.id}
                                        checked={field.value.includes(String(usuario.id))}
                                        onChange={(e) => {
                                          const value = String(usuario.id);
                                          const newValues = e.target.checked 
                                            ? [...field.value, value]
                                            : field.value.filter((val) => val !== value);
                                          field.onChange(newValues);
                                        }}
                                        className="h-4 w-4 rounded border-gray-300"
                                      />
                                      <label htmlFor={`user-${usuario.id}`} className="text-sm">
                                        {usuario.nome_completo || usuario.username}
                                      </label>
                                    </div>
                                  ))}
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          {/* Prioridade da Tarefa */}
                          <FormField
                            control={formEquipe.control}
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
                                      <SelectItem value="super_urgente">Super Urgente</SelectItem>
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
                            control={formEquipe.control}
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
                            control={formEquipe.control}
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
                            control={formEquipe.control}
                            name="data_limite"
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
                          
                          {/* Observações */}
                          <FormField
                            control={formEquipe.control}
                            name="observacoes"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Observações</FormLabel>
                                <FormControl>
                                  <Textarea 
                                    placeholder="Observações adicionais (opcional)" 
                                    className="min-h-[80px]" 
                                    {...field} 
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                      
                      {/* Descrições da Tarefa */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <FormLabel>Descrições da Tarefa</FormLabel>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={adicionarDescricao}
                            className="h-8 gap-1"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Adicionar Descrição
                          </Button>
                        </div>
                        
                        <div className="space-y-3">
                          {descricoesTarefa.map((desc) => (
                            <div key={desc.id} className="flex gap-2">
                              <Textarea
                                placeholder={`Descrição ${desc.id}`}
                                value={desc.texto}
                                onChange={(e) => atualizarDescricao(desc.id, e.target.value)}
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => removerDescricao(desc.id)}
                                disabled={descricoesTarefa.length === 1}
                                className="h-10 px-2"
                              >
                                <Trash className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <DialogFooter>
                        <Button type="submit" className="w-full md:w-auto">
                          Criar Tarefa em Equipe
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
              <Dialog open={openDialog} onOpenChange={setOpenDialog}>
                <DialogTrigger asChild>
                  <Button size="lg" className="bg-primary text-white rounded-md">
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
                                      <SelectItem value="super_urgente">Super Urgente</SelectItem>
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
                          
                          {/* Usuário Responsável */}
                          <FormField
                            control={form.control}
                            name="usuario_id"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Usuário Responsável</FormLabel>
                                <FormControl>
                                  <Select 
                                    onValueChange={field.onChange}
                                    value={field.value}
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="Selecione um usuário" />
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
                            name="data_limite"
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
                        </div>
                        
                        <div className="space-y-4">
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
                                    className="min-h-[120px]" 
                                    {...field} 
                                  />
                                </FormControl>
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
                                    placeholder="Observações adicionais (opcional)" 
                                    className="min-h-[80px]" 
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
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            {/* Total de Tarefas */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-center">Total de Tarefas</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-3xl font-bold">{totalTarefas}</div>
                <p className="text-muted-foreground text-sm">Todas as tarefas</p>
              </CardContent>
            </Card>
            
            {/* Tarefas Individuais */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-center">Tarefas Individuais</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-3xl font-bold">{tarefasIndividuais?.length || 0}</div>
                <p className="text-muted-foreground text-sm">Suas tarefas pessoais</p>
              </CardContent>
            </Card>
            
            {/* Tarefas em Equipe */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-center">Tarefas em Equipe</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-3xl font-bold">{tarefasEquipe?.length || 0}</div>
                <p className="text-muted-foreground text-sm">Tarefas compartilhadas</p>
              </CardContent>
            </Card>
            
            {/* Tarefas Atrasadas */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-center">Tarefas Atrasadas</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-3xl font-bold text-red-500">{tarefasAtrasadas?.length || 0}</div>
                <p className="text-muted-foreground text-sm">Prazo ultrapassado</p>
              </CardContent>
            </Card>
            
            {/* Tarefas Finalizadas */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-center">Tarefas Finalizadas</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-3xl font-bold text-green-500">{tarefasFinalizadas?.length || 0}</div>
                <p className="text-muted-foreground text-sm">Concluídas com sucesso</p>
              </CardContent>
            </Card>
          </div>
          
          <Tabs defaultValue="individuais">
            <div className="flex items-center justify-center mb-4">
              <TabsList className="grid grid-cols-4 w-full">
                <TabsTrigger value="individuais">Tarefas Individuais</TabsTrigger>
                <TabsTrigger value="equipe">Tarefas em Equipe</TabsTrigger>
                <TabsTrigger value="atrasadas">Tarefas Fora do Prazo</TabsTrigger>
                <TabsTrigger value="finalizadas">Tarefas Finalizadas</TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="individuais">
              {tarefasIndividuais && tarefasIndividuais.length > 0 ? (
                <div className="space-y-4 max-w-full pt-4">
                  {tarefasIndividuais.map((tarefa) => (
                    <Card key={tarefa.id} className="w-full overflow-hidden shadow-sm">
                      <div className="flex flex-col md:flex-row">
                        <div className="md:w-3/4 p-4">
                          <div className="flex items-center mb-2">
                            <h3 className="text-xl font-semibold mr-3">{tarefa.titulo}</h3>
                            <Badge 
                              variant={
                                tarefa.status === 'urgente' ? 'destructive' : 
                                tarefa.status === 'moderado' ? 'default' : 
                                'secondary'
                              }
                              className="ml-2"
                            >
                              {tarefa.status === 'urgente' ? 'Urgente' : 
                               tarefa.status === 'moderado' ? 'Moderado' : 
                               tarefa.status === 'leve' ? 'Leve' : 
                               tarefa.status}
                            </Badge>
                          </div>
                          
                          <div className="text-sm text-muted-foreground mb-2">
                            <span className="font-medium">Data Limite:</span> {tarefa.data_limite ? format(new Date(tarefa.data_limite), 'dd/MM/yyyy') : 'Não definida'}
                          </div>
                          
                          <div className="mb-4">
                            <p className="text-base">
                              {tarefa.descricoes && tarefa.descricoes.length > 0 ? 
                                tarefa.descricoes[0].descricao : 
                                "Sem descrição disponível"}
                            </p>
                          </div>
                          
                          {tarefa.observacoes && (
                            <div className="bg-muted p-3 rounded-md mt-2">
                              <p className="font-medium text-sm">Observações:</p>
                              <p className="text-sm">{tarefa.observacoes}</p>
                            </div>
                          )}
                          
                          {tarefa.processo_id && (
                            <div className="mt-2">
                              <span className="text-sm font-medium">Processo:</span>
                              <Badge variant="outline" className="ml-2">
                                #{tarefa.processo_id}
                              </Badge>
                            </div>
                          )}
                        </div>
                        
                        <div className="md:w-1/4 p-4 bg-muted/20 flex flex-col justify-center border-t md:border-t-0 md:border-l">
                          <div className="space-y-2">
                            <Button variant="outline" size="sm" className="w-full justify-start">
                              <Eye className="h-4 w-4 mr-2" /> Visualizar
                            </Button>
                            
                            {user?.papel === 'administrador' && (
                              <Button variant="outline" size="sm" className="w-full justify-start">
                                <Edit className="h-4 w-4 mr-2" /> Editar
                              </Button>
                            )}
                            
                            <Button 
                              variant="default" 
                              size="sm" 
                              className="w-full justify-start"
                              onClick={() => finalizarTarefa(tarefa.id)}
                            >
                              <Check className="h-4 w-4 mr-2" /> Finalizar Tarefa
                            </Button>
                          </div>
                        </div>
                      </div>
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
              <TarefasEquipe 
                tarefas={tarefasEquipe} 
                processos={processos}
                finalizarTarefa={(id) => finalizarTarefaMutation.mutate(id)}
                openDialogEquipe={openDialogEquipe}
                setOpenDialogEquipe={setOpenDialogEquipe}
                user={user}
              />
              
              <Dialog open={openDialogEquipe} onOpenChange={setOpenDialogEquipe}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Nova Tarefa em Equipe</DialogTitle>
                    <DialogDescription>
                      Preencha os campos abaixo para criar uma nova tarefa em equipe.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <Form {...formEquipe}>
                    <form onSubmit={formEquipe.handleSubmit(onSubmitEquipe)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          {/* Título da Tarefa */}
                          <FormField
                            control={formEquipe.control}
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
                            control={formEquipe.control}
                            name="usuarios"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Atribuir Usuários</FormLabel>
                                <FormDescription>
                                  Selecione os usuários que trabalharão nesta tarefa
                                </FormDescription>
                                <div className="h-40 overflow-auto border rounded-md p-2">
                                  {usuarios?.map((usuario) => (
                                    <div key={usuario.id} className="flex items-center space-x-2 my-2">
                                      <input
                                        type="checkbox"
                                        id={`user-${usuario.id}`}
                                        value={usuario.id}
                                        checked={field.value.includes(String(usuario.id))}
                                        onChange={(e) => {
                                          const value = String(usuario.id);
                                          const newValues = e.target.checked 
                                            ? [...field.value, value]
                                            : field.value.filter((val) => val !== value);
                                          field.onChange(newValues);
                                        }}
                                        className="h-4 w-4 rounded border-gray-300"
                                      />
                                      <label htmlFor={`user-${usuario.id}`} className="text-sm">
                                        {usuario.nome_completo || usuario.username}
                                      </label>
                                    </div>
                                  ))}
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          {/* Prioridade da Tarefa */}
                          <FormField
                            control={formEquipe.control}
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
                                      <SelectItem value="super_urgente">Super Urgente</SelectItem>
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
                            control={formEquipe.control}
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
                            control={formEquipe.control}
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
                            control={formEquipe.control}
                            name="data_limite"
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
                          
                          {/* Observações */}
                          <FormField
                            control={formEquipe.control}
                            name="observacoes"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Observações</FormLabel>
                                <FormControl>
                                  <Textarea 
                                    placeholder="Observações adicionais (opcional)" 
                                    className="min-h-[80px]" 
                                    {...field} 
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                      
                      {/* Descrições da Tarefa */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <FormLabel>Descrições da Tarefa</FormLabel>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={adicionarDescricao}
                            className="h-8 gap-1"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Adicionar Descrição
                          </Button>
                        </div>
                        
                        <div className="space-y-3">
                          {descricoesTarefa.map((desc) => (
                            <div key={desc.id} className="flex gap-2">
                              <Textarea
                                placeholder={`Descrição ${desc.id}`}
                                value={desc.texto}
                                onChange={(e) => atualizarDescricao(desc.id, e.target.value)}
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => removerDescricao(desc.id)}
                                disabled={descricoesTarefa.length === 1}
                                className="h-10 px-2"
                              >
                                <Trash className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <DialogFooter>
                        <Button type="submit" className="w-full md:w-auto">
                          Criar Tarefa em Equipe
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </TabsContent>
            
            <TabsContent value="atrasadas">
              <TarefasAtrasadas 
                tarefas={tarefasAtrasadas}
                finalizarTarefa={(id) => finalizarTarefaMutation.mutate(id)}
                user={user}
              />
            </TabsContent>
            
            <TabsContent value="finalizadas">
              <TarefasConcluidas 
                tarefas={tarefasFinalizadas}
                user={user}
              />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}