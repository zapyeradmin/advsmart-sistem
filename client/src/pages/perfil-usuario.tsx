import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import Layout from "@/components/layout";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  UserCircle, 
  Mail, 
  Key, 
  Bell, 
  Shield, 
  Calendar, 
  Clock 
} from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { NotificacoesPanel } from "../components/notificacoes-panel";

// Esquema de validação para atualização de perfil
const perfilFormSchema = z.object({
  nome_completo: z.string().min(3, {
    message: "Nome completo deve ter pelo menos 3 caracteres",
  }),
  email: z.string().email({
    message: "Formato de e-mail inválido",
  }),
  senha_atual: z.string().optional(),
  nova_senha: z.string().min(6, {
    message: "Nova senha deve ter pelo menos 6 caracteres",
  }).optional(),
  confirmar_senha: z.string().optional(),
}).refine((data) => {
  if (data.nova_senha && !data.senha_atual) {
    return false;
  }
  return true;
}, {
  message: "Senha atual é obrigatória para alterar a senha",
  path: ["senha_atual"],
}).refine((data) => {
  if (data.nova_senha && data.confirmar_senha && data.nova_senha !== data.confirmar_senha) {
    return false;
  }
  return true;
}, {
  message: "As senhas não coincidem",
  path: ["confirmar_senha"],
});

type PerfilFormValues = z.infer<typeof perfilFormSchema>;

export default function PerfilUsuarioPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isPendingPasswordChange, setIsPendingPasswordChange] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const form = useForm<PerfilFormValues>({
    resolver: zodResolver(perfilFormSchema),
    defaultValues: {
      nome_completo: user?.nome_completo || "",
      email: user?.email || "",
      senha_atual: "",
      nova_senha: "",
      confirmar_senha: "",
    },
    mode: "onChange",
  });

  // Atualiza o formulário quando os dados do usuário mudam
  useEffect(() => {
    if (user) {
      form.reset({
        nome_completo: user.nome_completo || "",
        email: user.email || "",
        senha_atual: "",
        nova_senha: "",
        confirmar_senha: "",
      });
    }
  }, [user, form]);

  const onSubmit = async (data: PerfilFormValues) => {
    setIsSavingProfile(true);
    try {
      // Implementar lógica para salvar o perfil
      console.log("Dados do perfil a serem salvos:", data);
      
      toast({
        title: "Perfil atualizado",
        description: "Suas informações foram atualizadas com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      toast({
        title: "Erro ao atualizar perfil",
        description: "Ocorreu um erro ao atualizar suas informações. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const { senha_atual, nova_senha } = form.getValues();
    
    if (!senha_atual || !nova_senha) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha a senha atual e a nova senha.",
        variant: "destructive",
      });
      return;
    }
    
    setIsPendingPasswordChange(true);
    try {
      // Implementar lógica para mudar a senha
      console.log("Mudando senha:", { senha_atual, nova_senha });
      
      toast({
        title: "Senha atualizada",
        description: "Sua senha foi atualizada com sucesso.",
      });
      
      form.setValue("senha_atual", "");
      form.setValue("nova_senha", "");
      form.setValue("confirmar_senha", "");
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      toast({
        title: "Erro ao alterar senha",
        description: "Ocorreu um erro ao alterar sua senha. Verifique se a senha atual está correta.",
        variant: "destructive",
      });
    } finally {
      setIsPendingPasswordChange(false);
    }
  };

  if (!user) return null;

  return (
    <Layout>
      <div className="container mx-auto py-6">
        <div className="flex flex-col md:flex-row justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Perfil do Usuário</h1>
            <p className="text-muted-foreground">
              Gerencie suas informações pessoais e notificações
            </p>
          </div>
        </div>

        <Tabs defaultValue="perfil" className="w-full">
          <TabsList className="grid w-full md:w-[400px] grid-cols-2">
            <TabsTrigger value="perfil">Perfil</TabsTrigger>
            <TabsTrigger value="notificacoes">Notificações</TabsTrigger>
          </TabsList>

          <TabsContent value="perfil" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Cartão de informações do perfil */}
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCircle className="h-5 w-5" />
                    <span>Detalhes do Perfil</span>
                  </CardTitle>
                  <CardDescription>
                    Suas informações pessoais
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 text-sm">
                    <div className="flex flex-col">
                      <span className="text-muted-foreground">Nome de Usuário</span>
                      <span className="font-medium">{user.username}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-muted-foreground">Nome Completo</span>
                      <span className="font-medium">{user.nome_completo || "Não informado"}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-muted-foreground">Email</span>
                      <span className="font-medium">{user.email || "Não informado"}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-muted-foreground">Função</span>
                      <span className="font-medium capitalize">{user.papel || "Usuário"}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-muted-foreground">Última Atualização</span>
                      <span className="font-medium">
                        {user.ultima_atualizacao 
                          ? new Date(user.ultima_atualizacao).toLocaleDateString('pt-BR') 
                          : "Nunca atualizado"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Formulário de edição de perfil */}
              <Card className="col-span-1 md:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    <span>Atualizar Informações</span>
                  </CardTitle>
                  <CardDescription>
                    Edite seus dados pessoais
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
                      <FormField
                        control={form.control}
                        name="nome_completo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome Completo</FormLabel>
                            <FormControl>
                              <Input placeholder="Seu nome completo" {...field} />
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
                              <Input placeholder="seu.email@exemplo.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button type="submit" className="w-full" disabled={isSavingProfile}>
                        {isSavingProfile ? "Salvando..." : "Salvar Alterações"}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              {/* Cartão de alteração de senha */}
              <Card className="col-span-1 md:col-span-3">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    <span>Alteração de Senha</span>
                  </CardTitle>
                  <CardDescription>
                    Atualize sua senha para manter sua conta segura
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <FormField
                        control={form.control}
                        name="senha_atual"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Senha Atual</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="nova_senha"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nova Senha</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="confirmar_senha"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirmar Nova Senha</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <Button 
                      type="button" 
                      onClick={handlePasswordChange} 
                      className="mt-6" 
                      disabled={isPendingPasswordChange}
                    >
                      {isPendingPasswordChange ? "Atualizando..." : "Atualizar Senha"}
                    </Button>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="notificacoes" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  <span>Minhas Notificações</span>
                </CardTitle>
                <CardDescription>
                  Gerencie suas notificações e alertas do sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <NotificacoesPanel />
                </div>
                <Separator className="my-4" />
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Preferências de Notificações</h3>
                  <p className="text-sm text-muted-foreground">
                    Configure quais tipos de notificações deseja receber
                  </p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="notif-processos" className="rounded" defaultChecked />
                      <label htmlFor="notif-processos" className="text-sm font-medium">Processos</label>
                    </div>
                    <p className="text-xs text-muted-foreground ml-6">
                      Receba notificações sobre atualizações em processos
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="notif-financeiro" className="rounded" defaultChecked />
                      <label htmlFor="notif-financeiro" className="text-sm font-medium">Financeiro</label>
                    </div>
                    <p className="text-xs text-muted-foreground ml-6">
                      Receba notificações sobre pagamentos e cobranças
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="notif-agenda" className="rounded" defaultChecked />
                      <label htmlFor="notif-agenda" className="text-sm font-medium">Agenda</label>
                    </div>
                    <p className="text-xs text-muted-foreground ml-6">
                      Receba lembretes de compromissos e audiências
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="notif-sistema" className="rounded" defaultChecked />
                      <label htmlFor="notif-sistema" className="text-sm font-medium">Sistema</label>
                    </div>
                    <p className="text-xs text-muted-foreground ml-6">
                      Receba notificações sobre atualizações do sistema
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button>Salvar Preferências</Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}