import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getQueryFn, apiRequest, queryClient } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { 
  Loader2, 
  UserPlus, 
  UserCog, 
  User, 
  Edit, 
  Key, 
  Lock, 
  Unlock, 
  Trash, 
  ShieldCheck,
  Power,
  PowerOff,
  Ban,
  CheckCircle2,
  MoreVertical,
  Check,
  X,
  Search
} from 'lucide-react';
import { Sidebar } from '@/components/ui/sidebar';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
} from "@/components/ui/alert-dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { format } from 'date-fns';

// Esquema do formulário de criação de usuário
const userFormSchema = z.object({
  username: z.string().min(3, {
    message: 'Nome de usuário deve ter pelo menos 3 caracteres',
  }),
  nome_completo: z.string().min(3, {
    message: 'Nome completo deve ter pelo menos 3 caracteres',
  }),
  email: z.string().email({
    message: 'Email inválido',
  }),
  papel: z.string({
    required_error: 'Selecione um papel',
  }),
  password: z.string().min(6, {
    message: 'Senha deve ter pelo menos 6 caracteres',
  }),
  confirmarSenha: z.string()
}).refine(data => data.password === data.confirmarSenha, {
  message: 'As senhas não coincidem',
  path: ['confirmarSenha'],
});

type UserFormValues = z.infer<typeof userFormSchema>;

// Interface do usuário
interface User {
  id: number;
  username: string;
  nome_completo: string;
  email: string;
  papel: string;
  ativo: boolean;
  ultima_atualizacao: string;
}

// Interface para permissões de usuário
interface Permissao {
  recurso: string;
  permitido: boolean;
}

// Esquema para formulário de edição de usuário
const editUserSchema = z.object({
  nome_completo: z.string().min(3, {
    message: 'Nome completo deve ter pelo menos 3 caracteres',
  }),
  email: z.string().email({
    message: 'Email inválido',
  }),
  papel: z.string({
    required_error: 'Selecione um papel',
  }),
});

type EditUserFormValues = z.infer<typeof editUserSchema>;

// Esquema para formulário de redefinição de senha
const resetPasswordSchema = z.object({
  novaSenha: z.string().min(6, {
    message: 'Senha deve ter pelo menos 6 caracteres',
  }),
  confirmarNovaSenha: z.string()
}).refine(data => data.novaSenha === data.confirmarNovaSenha, {
  message: 'As senhas não coincidem',
  path: ['confirmarNovaSenha'],
});

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

// Interface para props do componente de item de usuário
interface UsuarioListItemProps {
  usuario: User;
  onEdit: (usuario: User) => void;
  onResetPassword: (usuario: User) => void;
  onManagePermissions: (usuario: User) => void;
  onToggleActivation: (usuario: User) => void;
  onDelete: (usuario: User) => void;
  getPapelDescricao: (papel: string) => string;
}

// Componente que renderiza um item de usuário na lista
function UsuarioListItem({ 
  usuario, 
  onEdit, 
  onResetPassword, 
  onManagePermissions, 
  onToggleActivation, 
  onDelete,
  getPapelDescricao
}: UsuarioListItemProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 hover:bg-muted/50 transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent">
          <span className="text-lg font-semibold">
            {usuario.nome_completo.charAt(0)}
          </span>
        </div>
        <div>
          <p className="font-medium">{usuario.nome_completo}</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>@{usuario.username}</span>
            <span>•</span>
            <span>{usuario.email}</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4 self-end md:self-auto">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border">
            {getPapelDescricao(usuario.papel)}
          </span>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            usuario.ativo 
              ? 'bg-green-100 text-green-700' 
              : 'bg-red-100 text-red-700'
          }`}>
            {usuario.ativo ? 'Ativo' : 'Inativo'}
          </span>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Opções</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onEdit(usuario)}>
              <Edit className="h-4 w-4 mr-2" />
              Editar Usuário
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onResetPassword(usuario)}>
              <Key className="h-4 w-4 mr-2" />
              Redefinir Senha
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onManagePermissions(usuario)}>
              <ShieldCheck className="h-4 w-4 mr-2" />
              Permissões de Acesso
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {usuario.ativo ? (
              <DropdownMenuItem 
                onClick={() => onToggleActivation(usuario)}
                className="text-amber-600"
              >
                <Ban className="h-4 w-4 mr-2" />
                Desativar Usuário
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem 
                onClick={() => onToggleActivation(usuario)}
                className="text-green-600"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Ativar Usuário
              </DropdownMenuItem>
            )}
            {usuario.id !== 1 && (
              <DropdownMenuItem 
                onClick={() => onDelete(usuario)}
                className="text-red-600"
              >
                <Trash className="h-4 w-4 mr-2" />
                Excluir Usuário
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export default function UsuariosPage() {
  const { toast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [permissoesDialogOpen, setPermissoesDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  
  // Lista de recursos para permissões
  const recursos = [
    { id: "pagina_clientes", nome: "Página de Clientes" },
    { id: "pagina_processos", nome: "Página de Processos" },
    { id: "pagina_financeiro", nome: "Página Financeira" },
    { id: "pagina_relatorios", nome: "Página de Relatórios" },
    { id: "pagina_usuarios", nome: "Gerenciamento de Usuários" },
    { id: "pagina_configuracoes", nome: "Configurações do Sistema" },
    { id: "assistente_ia", nome: "Assistente IA" },
    { id: "cadastrar_cliente", nome: "Cadastrar Novos Clientes" },
    { id: "editar_cliente", nome: "Editar Clientes" },
    { id: "excluir_cliente", nome: "Excluir Clientes" },
    { id: "cadastrar_processo", nome: "Cadastrar Processos" },
    { id: "editar_processo", nome: "Editar Processos" },
    { id: "excluir_processo", nome: "Excluir Processos" },
    { id: "registrar_pagamento", nome: "Registrar Pagamentos" },
    { id: "gerar_relatorio", nome: "Gerar Relatórios" },
  ];
  
  // Consulta para buscar usuários
  const { data: usuarios, isLoading, error } = useQuery<User[]>({
    queryKey: ['/api/usuarios'],
    queryFn: getQueryFn({ on401: 'throw' }),
  });
  
  // Consulta para buscar permissões do usuário selecionado
  const { data: permissoes, isLoading: isLoadingPermissoes, refetch: refetchPermissoes } = useQuery<Permissao[]>({
    queryKey: ['/api/usuarios', selectedUser?.id, 'permissoes'],
    queryFn: selectedUser 
      ? async () => {
          const res = await fetch(`/api/usuarios/${selectedUser.id}/permissoes`);
          if (res.status === 401) throw new Error('Não autorizado');
          const data = await res.json();
          console.log(`Permissões carregadas para ${selectedUser.nome_completo}:`, data);
          return data;
        }
      : () => Promise.resolve([]),
    enabled: !!selectedUser && permissoesDialogOpen,
  });
  
  // Configuração do formulário
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      username: '',
      nome_completo: '',
      email: '',
      papel: '',
      password: '',
      confirmarSenha: '',
    },
  });
  
  // Mutation para criar usuário
  const createUserMutation = useMutation({
    mutationFn: async (data: UserFormValues) => {
      const { confirmarSenha, ...userData } = data;
      const res = await apiRequest('POST', '/api/usuarios', userData);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Erro ao criar usuário');
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Usuário criado',
        description: 'O usuário foi criado com sucesso.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/usuarios'] });
      queryClient.invalidateQueries({ queryKey: ['/api/referencias/advogados'] });
      form.reset();
      setFormOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Formulário de edição de usuário
  const editForm = useForm<EditUserFormValues>({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      nome_completo: '',
      email: '',
      papel: '',
    }
  });
  
  // Formulário de redefinição de senha
  const passwordForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      novaSenha: '',
      confirmarNovaSenha: '',
    }
  });
  
  // Mutation para editar usuário
  const editUserMutation = useMutation({
    mutationFn: async (data: EditUserFormValues & { id: number }) => {
      const { id, ...userData } = data;
      const res = await apiRequest('PUT', `/api/usuarios/${id}`, userData);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Erro ao atualizar usuário');
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Usuário atualizado',
        description: 'Os dados do usuário foram atualizados com sucesso.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/usuarios'] });
      queryClient.invalidateQueries({ queryKey: ['/api/referencias/advogados'] });
      setEditDialogOpen(false);
      setSelectedUser(null);
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Mutation para redefinir senha
  const resetPasswordMutation = useMutation({
    mutationFn: async (data: { id: number, novaSenha: string }) => {
      const { id, novaSenha } = data;
      const res = await apiRequest('POST', `/api/usuarios/${id}/redefinir-senha`, { novaSenha });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Erro ao redefinir senha');
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Senha redefinida',
        description: 'A senha do usuário foi redefinida com sucesso.',
      });
      setPasswordDialogOpen(false);
      setSelectedUser(null);
      passwordForm.reset();
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Mutation para definir permissão
  const setPermissaoMutation = useMutation({
    mutationFn: async (data: { usuarioId: number, recurso: string, permitido: boolean }) => {
      const { usuarioId, recurso, permitido } = data;
      console.log(`Definindo permissão: usuarioId=${usuarioId}, recurso=${recurso}, permitido=${permitido}`);
      const res = await apiRequest('POST', `/api/usuarios/${usuarioId}/permissoes`, { recurso, permitido });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Erro ao definir permissão');
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Permissão atualizada',
        description: 'A permissão foi atualizada com sucesso.',
      });
      refetchPermissoes();
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Mutation para ativar usuário
  const activateUserMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest('POST', `/api/usuarios/${id}/ativar`, {});
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Erro ao ativar usuário');
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Usuário ativado',
        description: 'O usuário foi ativado com sucesso.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/usuarios'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Mutation para desativar usuário
  const deactivateUserMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest('POST', `/api/usuarios/${id}/desativar`, {});
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Erro ao desativar usuário');
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Usuário desativado',
        description: 'O usuário foi desativado com sucesso.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/usuarios'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Mutation para excluir usuário
  const deleteUserMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest('DELETE', `/api/usuarios/${id}`, {});
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Erro ao excluir usuário');
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Usuário excluído',
        description: 'O usuário foi excluído com sucesso.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/usuarios'] });
      setDeleteDialogOpen(false);
      setSelectedUser(null);
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Manipuladores de eventos
  const handleEditUser = (usuario: User) => {
    setSelectedUser(usuario);
    editForm.reset({
      nome_completo: usuario.nome_completo,
      email: usuario.email,
      papel: usuario.papel,
    });
    setEditDialogOpen(true);
  };
  
  const handleResetPassword = (usuario: User) => {
    setSelectedUser(usuario);
    passwordForm.reset();
    setPasswordDialogOpen(true);
  };
  
  const handleManagePermissions = (usuario: User) => {
    setSelectedUser(usuario);
    setPermissoesDialogOpen(true);
  };
  
  const handleToggleActivation = (usuario: User) => {
    setSelectedUser(usuario);
    if (usuario.ativo) {
      deactivateUserMutation.mutate(usuario.id);
    } else {
      activateUserMutation.mutate(usuario.id);
    }
  };
  
  const handleDeleteUser = (usuario: User) => {
    setSelectedUser(usuario);
    setDeleteDialogOpen(true);
  };
  
  // Funções de envio de formulário
  function onSubmit(data: UserFormValues) {
    createUserMutation.mutate(data);
  }
  
  function onSubmitEdit(data: EditUserFormValues) {
    if (selectedUser) {
      editUserMutation.mutate({
        ...data,
        id: selectedUser.id
      });
    }
  }
  
  function onSubmitPasswordReset(data: ResetPasswordFormValues) {
    if (selectedUser) {
      resetPasswordMutation.mutate({
        id: selectedUser.id,
        novaSenha: data.novaSenha
      });
    }
  }
  
  // Verificar se uma permissão está ativa
  function isPermissaoAtiva(recursoId: string): boolean {
    if (!permissoes) return false;
    
    const permissao = permissoes.find(p => p.recurso === recursoId);
    // Log para depuração
    console.log(`Verificando permissão para ${recursoId}: ${permissao ? JSON.stringify(permissao) : 'não encontrada'}`);
    return permissao ? permissao.permitido : false;
  }
  
  // Obter descrição do papel do usuário
  function getPapelDescricao(papel: string): string {
    switch (papel) {
      case 'administrador':
        return 'Administrador';
      case 'advogado':
        return 'Advogado';
      case 'assistente':
        return 'Assistente';
      case 'estagiario':
        return 'Estagiário';
      case 'usuario':
        return 'Usuário';
      default:
        return papel;
    }
  }
  
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <UserCog className="h-7 w-7 text-accent" />
                Gerenciamento de Usuários
              </h1>
              <p className="text-muted-foreground">Administre todas as contas de usuários do sistema</p>
            </div>
            <div className="flex items-center gap-3">
              <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <UserPlus className="h-4 w-4" />
                    Novo Usuário
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[525px]">
                  <DialogHeader>
                    <DialogTitle>Criar Novo Usuário</DialogTitle>
                    <DialogDescription>
                      Preencha os dados abaixo para criar um novo usuário no sistema.
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome de Usuário</FormLabel>
                            <FormControl>
                              <Input placeholder="joao.silva" {...field} />
                            </FormControl>
                            <FormDescription>
                              Nome para login no sistema (sem espaços)
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="nome_completo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome Completo</FormLabel>
                            <FormControl>
                              <Input placeholder="João Silva" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input placeholder="joao.silva@exemplo.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="papel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Papel</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione um papel" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="administrador">Administrador</SelectItem>
                                <SelectItem value="advogado">Advogado</SelectItem>
                                <SelectItem value="assistente">Assistente</SelectItem>
                                <SelectItem value="estagiario">Estagiário</SelectItem>
                                <SelectItem value="usuario">Usuário Regular</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              O papel determina as permissões do usuário no sistema
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Senha</FormLabel>
                            <FormControl>
                              <Input type="password" {...field} />
                            </FormControl>
                            <FormDescription>
                              Mínimo de 6 caracteres
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="confirmarSenha"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirmar Senha</FormLabel>
                            <FormControl>
                              <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <DialogFooter>
                        <Button 
                          type="submit" 
                          disabled={createUserMutation.isPending}
                        >
                          {createUserMutation.isPending && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
                          Criar Usuário
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
              
              {/* Diálogo de Edição de Usuário */}
              <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent className="sm:max-w-[525px]">
                  <DialogHeader>
                    <DialogTitle>Editar Usuário</DialogTitle>
                    <DialogDescription>
                      Faça as alterações necessárias nos dados do usuário.
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...editForm}>
                    <form onSubmit={editForm.handleSubmit(onSubmitEdit)} className="space-y-4">
                      <FormField
                        control={editForm.control}
                        name="nome_completo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome Completo</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={editForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={editForm.control}
                        name="papel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Papel</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="administrador">Administrador</SelectItem>
                                <SelectItem value="advogado">Advogado</SelectItem>
                                <SelectItem value="assistente">Assistente</SelectItem>
                                <SelectItem value="estagiario">Estagiário</SelectItem>
                                <SelectItem value="usuario">Usuário Regular</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              O papel determina as permissões do usuário no sistema
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <DialogFooter>
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => setEditDialogOpen(false)}
                        >
                          Cancelar
                        </Button>
                        <Button 
                          type="submit" 
                          disabled={editUserMutation.isPending}
                        >
                          {editUserMutation.isPending && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
                          Salvar Alterações
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
              
              {/* Diálogo de Redefinição de Senha */}
              <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
                <DialogContent className="sm:max-w-[525px]">
                  <DialogHeader>
                    <DialogTitle>Redefinir Senha</DialogTitle>
                    <DialogDescription>
                      Defina uma nova senha para o usuário {selectedUser?.nome_completo}.
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...passwordForm}>
                    <form onSubmit={passwordForm.handleSubmit(onSubmitPasswordReset)} className="space-y-4">
                      <FormField
                        control={passwordForm.control}
                        name="novaSenha"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nova Senha</FormLabel>
                            <FormControl>
                              <Input type="password" {...field} />
                            </FormControl>
                            <FormDescription>
                              Mínimo de 6 caracteres
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={passwordForm.control}
                        name="confirmarNovaSenha"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirmar Nova Senha</FormLabel>
                            <FormControl>
                              <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <DialogFooter>
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => setPasswordDialogOpen(false)}
                        >
                          Cancelar
                        </Button>
                        <Button 
                          type="submit" 
                          disabled={resetPasswordMutation.isPending}
                        >
                          {resetPasswordMutation.isPending && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
                          Redefinir Senha
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
              
              {/* Diálogo de Gerenciamento de Permissões */}
              <Dialog open={permissoesDialogOpen} onOpenChange={setPermissoesDialogOpen}>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Permissões de Acesso</DialogTitle>
                    <DialogDescription>
                      Configure as permissões de acesso do usuário {selectedUser?.nome_completo}.
                    </DialogDescription>
                  </DialogHeader>
                  
                  {isLoadingPermissoes ? (
                    <div className="flex justify-center items-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium mb-2">Status atual das permissões:</h4>
                        <div className="text-xs">
                          {permissoes && permissoes.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {recursos.map(recurso => (
                                <div key={recurso.id} className="flex items-center justify-between space-x-2 p-2 rounded-md border">
                                  <span>{recurso.nome}</span>
                                  <Switch
                                    checked={isPermissaoAtiva(recurso.id)}
                                    onCheckedChange={(checked) => {
                                      if (selectedUser) {
                                        console.log(`Alterando permissão: ${recurso.id} para ${checked ? 'permitido' : 'não permitido'}`);
                                        setPermissaoMutation.mutate({
                                          usuarioId: selectedUser.id,
                                          recurso: recurso.id,
                                          permitido: checked
                                        });
                                      }
                                    }}
                                    disabled={setPermissaoMutation.isPending || selectedUser?.id === 1}
                                  />
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-sm text-muted-foreground text-center p-4">
                              Nenhuma permissão configurada para este usuário.
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {selectedUser?.id === 1 && (
                        <div className="bg-amber-50 text-amber-800 p-3 rounded-md text-sm">
                          <p className="font-medium">Nota:</p>
                          <p>O usuário administrador principal tem acesso completo ao sistema e suas permissões não podem ser alteradas.</p>
                        </div>
                      )}
                      
                      <DialogFooter>
                        <Button 
                          type="button" 
                          onClick={() => setPermissoesDialogOpen(false)}
                        >
                          Fechar
                        </Button>
                      </DialogFooter>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
              
              {/* Diálogo de Confirmação de Exclusão */}
              <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja excluir o usuário <span className="font-medium">{selectedUser?.nome_completo}</span>?
                      Esta ação não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        if (selectedUser) {
                          deleteUserMutation.mutate(selectedUser.id);
                        }
                      }}
                      disabled={deleteUserMutation.isPending}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {deleteUserMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Excluir Usuário
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </header>

        {/* Filtro e busca */}
        <div className="mt-6 mb-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              type="text" 
              placeholder="Buscar usuários..." 
              className="pl-10"
            />
          </div>
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Todos os papéis" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os papéis</SelectItem>
              <SelectItem value="administrador">Administrador</SelectItem>
              <SelectItem value="advogado">Advogado</SelectItem>
              <SelectItem value="assistente">Assistente</SelectItem>
              <SelectItem value="estagiario">Estagiário</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os status</SelectItem>
              <SelectItem value="ativo">Ativos</SelectItem>
              <SelectItem value="inativo">Inativos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Lista de usuários */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="bg-destructive/10 p-4 rounded-md text-destructive">
            Erro ao carregar usuários. Por favor, tente novamente.
          </div>
        ) : (
          <Card className="overflow-hidden">
            <CardHeader className="py-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg font-sans">Lista de Usuários</CardTitle>
                <div className="text-sm text-muted-foreground">
                  Mostrando {usuarios?.length || 0} usuário(s)
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 divide-y divide-background">
                {!usuarios || usuarios.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-muted-foreground">Nenhum usuário cadastrado ainda.</p>
                  </div>
                ) : (
                  usuarios.map((usuario) => (
                    <UsuarioListItem 
                      key={usuario.id}
                      usuario={usuario}
                      onEdit={handleEditUser}
                      onResetPassword={handleResetPassword}
                      onManagePermissions={handleManagePermissions}
                      onToggleActivation={handleToggleActivation}
                      onDelete={handleDeleteUser}
                      getPapelDescricao={getPapelDescricao}
                    />
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}