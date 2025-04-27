import { useEffect } from "react";
import { useLocation } from "wouter";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Briefcase, Lock, User, Users, BanknoteIcon, Loader2 } from "lucide-react";

const loginFormSchema = z.object({
  username: z.string().min(1, "Usuário é obrigatório"),
  password: z.string().min(1, "Senha é obrigatória"),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

export default function AuthPage() {
  const [location, navigate] = useLocation();
  const { user, loginMutation } = useAuth();

  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onLoginSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values);
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left side - Form */}
      <div className="flex flex-col justify-center items-center w-full md:w-1/2 p-6">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <Briefcase className="h-8 w-8" />
              </div>
            </div>
            <h1 className="text-2xl font-bold mb-2">ADVSMART IA</h1>
            <p className="text-muted-foreground">Sistema de Gestão para Escritórios de Advocacia</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Entrar no Sistema</CardTitle>
              <CardDescription>
                Digite suas credenciais para acessar sua conta.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...loginForm}>
                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                  <FormField
                    control={loginForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Usuário</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Seu nome de usuário" className="pl-10" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={loginForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Senha</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input type="password" placeholder="Sua senha" className="pl-10" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={loginMutation.isPending}
                  >
                    {loginMutation.isPending ? (
                      <>
                        <span className="mr-2">Entrando...</span>
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </>
                    ) : (
                      "Entrar"
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right side - Hero image */}
      <div className="hidden md:block md:w-1/2 bg-secondary p-10">
        <div className="h-full flex flex-col justify-center">
          <h2 className="text-3xl font-bold mb-4">Gerencie seu escritório de advocacia com eficiência</h2>
          <p className="text-muted-foreground mb-8">
            Nossa plataforma oferece ferramentas completas para gestão de clientes, processos, 
            financeiro e documentos em um só lugar, com uma interface moderna e intuitiva.
          </p>
          
          <div className="space-y-6">
            <div className="flex items-start">
              <div className="mr-4 mt-1 w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Gestão de Clientes</h3>
                <p className="text-sm text-muted-foreground">
                  Cadastre e gerencie informações completas de clientes pessoa física e jurídica.
                </p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="mr-4 mt-1 w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <Briefcase className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Controle de Processos</h3>
                <p className="text-sm text-muted-foreground">
                  Acompanhe o andamento de todos os processos com detalhes completos e alertas de prazos.
                </p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="mr-4 mt-1 w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <BanknoteIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Financeiro Integrado</h3>
                <p className="text-sm text-muted-foreground">
                  Controle honorários, despesas e recebimentos com relatórios detalhados.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
