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
  const [activeTab, setActiveTab] = useState("individuais");
  const [descricoesTarefa, setDescricoesTarefa] = useState([
    { id: 1, texto: "" }
  ]);

  // Buscar tarefas
  const { data: tarefas = [] } = useQuery({
    queryKey: ["/api/tarefas"],
    refetchOnWindowFocus: false
  });

  // Buscar usuários (para atribuição)
  const { data: usuarios = [] } = useQuery({
    queryKey: ["/api/usuarios"],
  });

  // Buscar processos
  const { data: processos = [] } = useQuery({
    queryKey: ["/api/processos"],
  });

  // Filtrar tarefas por tipo
  const tarefasIndividuais = tarefas.filter(t => t.tipo_tarefa === 'individual' && t.status !== 'finalizada');
  const tarefasEquipe = tarefas.filter(t => t.tipo_tarefa === 'equipe' && t.status !== 'finalizada');
  const tarefasAtrasadas = tarefas.filter(t => {
    if (t.status === 'finalizada') return false;
    if (!t.data_limite) return false;
    
    const dataLimite = new Date(t.data_limite);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    
    return dataLimite < hoje;
  });
  const tarefasFinalizadas = tarefas.filter(t => t.status === 'finalizada');

  // Mutation para finalizar tarefas
  const finalizarTarefaMutation = useMutation({
    mutationFn: async (tarefaId) => {
      await apiRequest("PATCH", `/api/tarefas/${tarefaId}/finalizar`);
    },
    onSuccess: () => {
      toast({
        title: "Tarefa finalizada com sucesso!",
        description: "A tarefa foi marcada como concluída."
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
    },
    onError: (error) => {
      toast({
        title: "Erro ao finalizar tarefa",
        description: "Ocorreu um erro ao tentar finalizar a tarefa. Tente novamente.",
        variant: "destructive"
      });
      console.error("Erro ao finalizar tarefa:", error);
    }
  });

  // Funções para gerenciar descrições de tarefas
  const adicionarDescricao = () => {
    setDescricoesTarefa([...descricoesTarefa, { id: descricoesTarefa.length + 1, texto: "" }]);
  };

  const removerDescricao = (id) => {
    const novasDescricoes = descricoesTarefa.filter(desc => desc.id !== id);
    
    // Reorganizar os IDs se necessário
    const descricoesAtualizadas = novasDescricoes.map((desc, index) => {
      return { ...desc, id: index + 1 };
    });
    
    setDescricoesTarefa(descricoesAtualizadas);
  };

  const atualizarDescricao = (id, texto) => {
    const novasDescricoes = descricoesTarefa.map(desc => {
      if (desc.id === id) {
        return { ...desc, texto };
      }
      return desc;
    });
    
    setDescricoesTarefa(novasDescricoes);
  };

  // Validação do formulário de Nova Tarefa
  const formSchema = z.object({
    titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
    usuario_id: z.number().int().positive("Selecione um usuário"),
    data_inicio: z.date({
      required_error: "Data de início é obrigatória",
    }),
    data_limite: z.date({
      required_error: "Data limite é obrigatória",
    }),
    processo_id: z.number().int().positive("Selecione um processo").optional(),
    status: z.enum(["super_urgente", "urgente", "moderado", "leve"], {
      required_error: "Selecione uma prioridade",
    }),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      titulo: "",
      usuario_id: undefined,
      data_inicio: undefined,
      data_limite: undefined,
      processo_id: undefined,
      status: undefined,
    },
  });

  const onSubmit = async (values) => {
    const descricoes = descricoesTarefa
      .filter(desc => desc.texto.trim() !== "")
      .map(desc => desc.texto);
    
    if (descricoes.length === 0) {
      toast({
        title: "Erro ao criar tarefa",
        description: "Adicione pelo menos uma descrição para a tarefa",
        variant: "destructive"
      });
      return;
    }

    try {
      const requestBody = {
        ...values,
        tipo_tarefa: "individual",
        descricoes,
      };

      // Verificar se há usuário selecionado
      if (!requestBody.usuario_id) {
        toast({
          title: "Erro ao criar tarefa",
          description: "Selecione um usuário para atribuir a tarefa",
          variant: "destructive"
        });
        return;
      }

      await apiRequest("POST", "/api/tarefas", requestBody);
      
      toast({
        title: "Tarefa criada com sucesso!",
        description: "A nova tarefa foi adicionada."
      });
      
      // Reset do formulário
      form.reset();
      setDescricoesTarefa([{ id: 1, texto: "" }]);
      setOpenDialog(false);
      
      // Atualizar a lista de tarefas
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
      
    } catch (error) {
      toast({
        title: "Erro ao criar tarefa",
        description: "Ocorreu um erro ao tentar criar a tarefa. Verifique os dados e tente novamente.",
        variant: "destructive"
      });
      console.error("Erro ao criar tarefa:", error);
    }
  };

  // Validação do formulário de Nova Tarefa em Equipe
  const formSchemaEquipe = z.object({
    titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
    usuarios_ids: z.array(z.number().int().positive()).min(1, "Selecione pelo menos um usuário"),
    data_inicio: z.date({
      required_error: "Data de início é obrigatória",
    }),
    data_limite: z.date({
      required_error: "Data limite é obrigatória",
    }),
    processo_id: z.number().int().positive("Selecione um processo").optional(),
    status: z.enum(["super_urgente", "urgente", "moderado", "leve"], {
      required_error: "Selecione uma prioridade",
    }),
  });

  const formEquipe = useForm({
    resolver: zodResolver(formSchemaEquipe),
    defaultValues: {
      titulo: "",
      usuarios_ids: [],
      data_inicio: undefined,
      data_limite: undefined,
      processo_id: undefined,
      status: undefined,
    },
  });

  const onSubmitEquipe = async (values) => {
    const descricoes = descricoesTarefa
      .filter(desc => desc.texto.trim() !== "")
      .map(desc => desc.texto);
    
    if (descricoes.length === 0) {
      toast({
        title: "Erro ao criar tarefa em equipe",
        description: "Adicione pelo menos uma descrição para a tarefa",
        variant: "destructive"
      });
      return;
    }

    try {
      const requestBody = {
        ...values,
        tipo_tarefa: "equipe",
        descricoes,
      };

      // Verificar se há usuários selecionados
      if (!requestBody.usuarios_ids || requestBody.usuarios_ids.length === 0) {
        toast({
          title: "Erro ao criar tarefa em equipe",
          description: "Selecione pelo menos um usuário para atribuir a tarefa",
          variant: "destructive"
        });
        return;
      }

      await apiRequest("POST", "/api/tarefas/equipe", requestBody);
      
      toast({
        title: "Tarefa em equipe criada com sucesso!",
        description: "A nova tarefa foi atribuída aos usuários selecionados."
      });
      
      // Reset do formulário
      formEquipe.reset();
      setDescricoesTarefa([{ id: 1, texto: "" }]);
      setOpenDialogEquipe(false);
      
      // Atualizar a lista de tarefas
      queryClient.invalidateQueries({ queryKey: ["/api/tarefas"] });
      
    } catch (error) {
      toast({
        title: "Erro ao criar tarefa em equipe",
        description: "Ocorreu um erro ao tentar criar a tarefa. Verifique os dados e tente novamente.",
        variant: "destructive"
      });
      console.error("Erro ao criar tarefa em equipe:", error);
    }
  };

  // Efeito para resetar as descrições ao abrir/fechar os dialogs
  useEffect(() => {
    if (!openDialog && !openDialogEquipe) {
      setDescricoesTarefa([{ id: 1, texto: "" }]);
    }
  }, [openDialog, openDialogEquipe]);

  useEffect(() => {
    console.log({
      tarefasIndividuais,
      tarefasEquipe,
      tarefasAtrasadas,
      tarefasFinalizadas
    });
  }, [tarefasIndividuais, tarefasEquipe, tarefasAtrasadas, tarefasFinalizadas]);

  return (
    <Layout>
      <div className="container py-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Gestão de Tarefas</h1>
            <p className="text-muted-foreground mt-1">
              Crie, atribua e gerencie tarefas individuais e em equipe.
            </p>
          </div>
          
          <div className="flex gap-2">
            <Dialog open={openDialogEquipe} onOpenChange={setOpenDialogEquipe}>
              <DialogTrigger asChild>
                <Button size="lg" className="bg-primary text-white rounded-md">
                  + Nova Tarefa em Equipe
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Nova Tarefa em Equipe</DialogTitle>
                  <DialogDescription>
                    Preencha os campos abaixo para criar uma nova tarefa para múltiplos usuários.
                  </DialogDescription>
                </DialogHeader>
                
                <Form {...formEquipe}>
                  <form onSubmit={formEquipe.handleSubmit(onSubmitEquipe)}>
                    <div className="grid gap-4 my-4">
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
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Selecionar Usuários */}
                        <FormField
                          control={formEquipe.control}
                          name="usuarios_ids"
                          render={({ field }) => (
                            <FormItem className="space-y-2">
                              <FormLabel>Atribuir a</FormLabel>
                              <FormControl>
                                <Select
                                  value={field.value}
                                  onValueChange={(value) => {
                                    if (value === "todos") {
                                      // Atribuir a todos os usuários
                                      field.onChange(usuarios.map(u => u.id));
                                    } else {
                                      // Adicionar ou remover usuário selecionado
                                      const userId = parseInt(value);
                                      if (field.value.includes(userId)) {
                                        field.onChange(field.value.filter(id => id !== userId));
                                      } else {
                                        field.onChange([...field.value, userId]);
                                      }
                                    }
                                  }}
                                >
                                  <SelectTrigger className="w-full h-10">
                                    <SelectValue placeholder="Selecione usuários" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <ScrollArea className="h-60">
                                      <SelectItem value="todos">Todos os Usuários</SelectItem>
                                      {usuarios.map((usuario) => (
                                        <div key={usuario.id} className="flex items-center px-2 py-1">
                                          <input
                                            type="checkbox"
                                            id={`user-${usuario.id}`}
                                            checked={field.value.includes(usuario.id)}
                                            onChange={() => {
                                              if (field.value.includes(usuario.id)) {
                                                field.onChange(field.value.filter(id => id !== usuario.id));
                                              } else {
                                                field.onChange([...field.value, usuario.id]);
                                              }
                                            }}
                                            className="mr-2"
                                          />
                                          <label htmlFor={`user-${usuario.id}`}>
                                            {usuario.nome_completo || usuario.username}
                                          </label>
                                        </div>
                                      ))}
                                    </ScrollArea>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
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
                                        "w-full pl-3 text-left font-normal h-10",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value ? (
                                        format(field.value, "dd/MM/yyyy")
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
                                        "w-full pl-3 text-left font-normal h-10",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value ? (
                                        format(field.value, "dd/MM/yyyy")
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
                                    initialFocus
                                    locale={ptBR}
                                  />
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Processo Relacionado */}
                        <FormField
                          control={formEquipe.control}
                          name="processo_id"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Processo Relacionado (opcional)</FormLabel>
                              <Select
                                onValueChange={(value) => field.onChange(parseInt(value))}
                                value={field.value ? field.value.toString() : ""}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Selecione um processo" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <ScrollArea className="h-52">
                                    {processos.map((processo) => (
                                      <SelectItem key={processo.id} value={processo.id.toString()}>
                                        #{processo.id} - {processo.cliente?.nome || "Sem cliente"} - {processo.numero_processo || "Sem número"}
                                      </SelectItem>
                                    ))}
                                  </ScrollArea>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Status de Prioridade */}
                        <FormField
                          control={formEquipe.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Prioridade</FormLabel>
                              <Select
                                onValueChange={field.onChange}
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
                      </div>

                      {/* Descrições da Tarefa */}
                      <div className="space-y-4">
                        <FormLabel>Descrições da Tarefa</FormLabel>
                        
                        <div className="space-y-3">
                          {descricoesTarefa.map((desc) => (
                            <div key={desc.id}>
                              <Textarea
                                placeholder={`Descrição ${desc.id}`}
                                value={desc.texto}
                                onChange={(e) => atualizarDescricao(desc.id, e.target.value)}
                                className="w-full"
                              />
                            </div>
                          ))}
                        </div>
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
                  <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid gap-4 my-4">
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
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Selecionar Usuário */}
                        <FormField
                          control={form.control}
                          name="usuario_id"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Atribuir a</FormLabel>
                              <Select
                                onValueChange={(value) => field.onChange(parseInt(value))}
                                value={field.value ? field.value.toString() : ""}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Selecione um usuário" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <ScrollArea className="h-52">
                                    {usuarios.map((usuario) => (
                                      <SelectItem key={usuario.id} value={usuario.id.toString()}>
                                        {usuario.nome_completo || usuario.username}
                                      </SelectItem>
                                    ))}
                                  </ScrollArea>
                                </SelectContent>
                              </Select>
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
                                        "w-full pl-3 text-left font-normal h-10",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value ? (
                                        format(field.value, "dd/MM/yyyy")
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
                                        "w-full pl-3 text-left font-normal h-10",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value ? (
                                        format(field.value, "dd/MM/yyyy")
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
                                    initialFocus
                                    locale={ptBR}
                                  />
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Processo Relacionado */}
                        <FormField
                          control={form.control}
                          name="processo_id"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Processo Relacionado (opcional)</FormLabel>
                              <Select
                                onValueChange={(value) => field.onChange(parseInt(value))}
                                value={field.value ? field.value.toString() : ""}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Selecione um processo" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <ScrollArea className="h-52">
                                    {processos.map((processo) => (
                                      <SelectItem key={processo.id} value={processo.id.toString()}>
                                        #{processo.id} - {processo.cliente?.nome || "Sem cliente"} - {processo.numero_processo || "Sem número"}
                                      </SelectItem>
                                    ))}
                                  </ScrollArea>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Status de Prioridade */}
                        <FormField
                          control={form.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Prioridade</FormLabel>
                              <Select
                                onValueChange={field.onChange}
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
                    </div>
                    
                    <DialogFooter>
                      <Button type="submit" className="w-full md:w-auto">
                        Criar Tarefa
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Cards de Resumo */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-center text-lg">Total de Tarefas</CardTitle>
            </CardHeader>
            <CardContent className="py-3 text-center">
              <p className="text-3xl font-bold">{tarefas.length}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-center text-lg">Tarefas Individuais</CardTitle>
            </CardHeader>
            <CardContent className="py-3 text-center">
              <p className="text-3xl font-bold">{tarefasIndividuais.length}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-center text-lg">Tarefas em Equipe</CardTitle>
            </CardHeader>
            <CardContent className="py-3 text-center">
              <p className="text-3xl font-bold">{tarefasEquipe.length}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-center text-lg">Tarefas Atrasadas</CardTitle>
            </CardHeader>
            <CardContent className="py-3 text-center">
              <p className="text-3xl font-bold text-red-500">{tarefasAtrasadas.length}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-center text-lg">Tarefas Finalizadas</CardTitle>
            </CardHeader>
            <CardContent className="py-3 text-center">
              <p className="text-3xl font-bold text-green-500">{tarefasFinalizadas.length}</p>
            </CardContent>
          </Card>
        </div>
        
        <div className="border rounded-lg">
          <Tabs defaultValue="individuais" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full justify-start border-b rounded-none p-0">
              <TabsTrigger value="individuais" className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                Tarefas Individuais
              </TabsTrigger>
              <TabsTrigger value="equipe" className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                Tarefas em Equipe
              </TabsTrigger>
              <TabsTrigger value="atrasadas" className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                Tarefas Atrasadas
              </TabsTrigger>
              <TabsTrigger value="finalizadas" className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                Tarefas Finalizadas
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="individuais">
              <ScrollArea className="h-[calc(100vh-350px)]">
                <div className="pt-4">
                  {!tarefasIndividuais || tarefasIndividuais.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                      <div className="rounded-full bg-muted p-3 mb-4">
                        <PlusCircle className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-medium mb-2">Nenhuma tarefa individual</h3>
                      <p className="text-muted-foreground max-w-md mb-6">
                        Você não tem tarefas individuais atribuídas. Clique no botão "Nova Tarefa" para criar.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 max-w-full">
                      {tarefasIndividuais.map((tarefa) => (
                        <Card key={tarefa.id} className="w-full overflow-hidden shadow-sm">
                          <div className="flex flex-col md:flex-row">
                            <div className="md:w-3/4 p-4">
                              <div className="flex items-center mb-2">
                                <h3 className="text-xl font-semibold mr-3">{tarefa.titulo}</h3>
                                <Badge 
                                  variant={
                                    tarefa.status === 'urgente' || tarefa.status === 'super_urgente' ? 'destructive' : 
                                    tarefa.status === 'moderado' ? 'default' : 
                                    'secondary'
                                  }
                                  className="ml-2"
                                >
                                  {tarefa.status === 'super_urgente' ? 'Super Urgente' : 
                                   tarefa.status === 'urgente' ? 'Urgente' : 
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
                                  onClick={() => finalizarTarefaMutation.mutate(tarefa.id)}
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
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="equipe">
              <ScrollArea className="h-[calc(100vh-350px)]">
                <TarefasEquipe 
                  tarefas={tarefasEquipe}
                  processos={processos}
                  finalizarTarefa={(id) => finalizarTarefaMutation.mutate(id)}
                  openDialogEquipe={openDialogEquipe}
                  setOpenDialogEquipe={setOpenDialogEquipe}
                  user={user}
                />
              </ScrollArea>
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
        </div>
      </div>
    </Layout>
  );
}
