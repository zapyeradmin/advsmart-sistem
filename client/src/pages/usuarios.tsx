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
  X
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
import {
  Switch
} from "@/components/ui/switch";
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
}

export default function UsuariosPage() {
  const { toast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  
  // Consulta para buscar usuários
  const { data: usuarios, isLoading, error } = useQuery<User[]>({
    queryKey: ['/api/usuarios'],
    queryFn: getQueryFn({ on401: 'throw' }),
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
  
  function onSubmit(data: UserFormValues) {
    createUserMutation.mutate(data);
  }
  
  // Mapear papel para descrição mais amigável
  function getPapelDescricao(papel: string): string {
    switch (papel) {
      case 'administrador': return 'Administrador';
      case 'advogado': return 'Advogado';
      case 'assistente': return 'Assistente';
      case 'estagiario': return 'Estagiário';
      case 'usuario': return 'Usuário Regular';
      default: return papel;
    }
  }
  
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Gerenciamento de Usuários</h1>
          <Dialog open={formOpen} onOpenChange={setFormOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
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
        </div>
        
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="bg-destructive/10 p-4 rounded-md text-destructive">
            Erro ao carregar usuários. Por favor, tente novamente.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {usuarios?.map((usuario) => (
              <Card key={usuario.id} className="overflow-hidden">
                <CardHeader className="bg-primary/5 pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg">{usuario.nome_completo}</CardTitle>
                    <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/20 text-primary">
                      {getPapelDescricao(usuario.papel)}
                    </div>
                  </div>
                  <CardDescription>@{usuario.username}</CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex items-center text-sm">
                      <UserCog className="mr-2 h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">ID: {usuario.id}</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <User className="mr-2 h-4 w-4 text-muted-foreground" />
                      <span>{usuario.email}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t bg-muted/20 py-2">
                  <div className="text-xs text-muted-foreground w-full text-right">
                    {usuario.id === 1 && "Usuário Administrador Principal"}
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}