import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Briefcase, Lock, User, CheckCircle, AlertTriangle, Shield, Brain, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
// Logo carregada diretamente do diretório public

const loginFormSchema = z.object({
  username: z.string().min(1, "Usuário é obrigatório"),
  password: z.string().min(1, "Senha é obrigatória"),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

export default function AuthPage() {
  const [location, navigate] = useLocation();
  const { user, loginMutation } = useAuth();
  const [capsLockOn, setCapsLockOn] = useState(false);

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

  // Detectar Caps Lock
  const handleKeyPress = (e: React.KeyboardEvent) => {
    const capsLockOn = e.getModifierState("CapsLock");
    setCapsLockOn(capsLockOn);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/30 relative overflow-hidden">
      {/* Formas decorativas em segundo plano */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-accent/5 blur-3xl"></div>
        <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-blue-500/5 blur-3xl"></div>
        <div className="absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl"></div>
      </div>

      {/* Padrão reticular decorativo */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] pointer-events-none z-0"></div>

      <div className="container max-w-screen-xl mx-auto px-4 z-10">
        <div className="flex flex-col md:flex-row rounded-3xl bg-card/60 border border-border/30 backdrop-blur-sm shadow-2xl overflow-hidden">
          {/* Lado esquerdo - "Imagem" de Hero */}
          <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-accent/80 to-secondary/80 relative text-white p-10">
            <div className="absolute top-0 left-0 w-full h-full bg-grid-pattern-dark opacity-10"></div>
            <div className="absolute top-0 left-0 w-full h-full bg-noise-pattern opacity-5"></div>
            
            <div className="relative h-full flex flex-col justify-between z-10">
              <div className="flex flex-col items-center justify-center mt-2">
                <img 
                  src="/advsmart-logo-new.png" 
                  alt="ADVSMART IA" 
                  className="h-16 mb-8" 
                />
              
                <h2 className="text-4xl font-extrabold mb-6 leading-tight text-center">
                  Sistema jurídico <br />potencializado por <br />inteligência artificial
                </h2>
                
                <div className="space-y-6 mt-10">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                      <Shield className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Gestão completa</h3>
                      <p className="text-white/70 mt-1 leading-relaxed">
                        Controle total de processos, documentos e fluxos de trabalho em uma única plataforma.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                      <Brain className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Assistente inteligente</h3>
                      <p className="text-white/70 mt-1 leading-relaxed">
                        IA avançada para pesquisa jurídica, análise de documentos e previsões estratégicas.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="pb-6">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-green-300" />
                  <span className="text-sm text-white/90">Certificado pelo OAB Digital</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Lado direito - Form */}
          <div className="flex-1 p-6 md:p-10 lg:p-12">
            <div className="max-w-md mx-auto">
              <div className="flex flex-col items-center text-center lg:items-start lg:text-left lg:flex-row lg:justify-between">
                <div className="order-2 lg:order-1 mt-4 lg:mt-0">
                  <h1 className="text-2xl font-bold">Bem-vindo de volta</h1>
                  <p className="text-muted-foreground mt-1">Acesse sua conta para continuar</p>
                </div>
                <div className="order-1 lg:order-2 lg:hidden mb-4">
                  <img 
                    src="/advsmart-logo-new.png" 
                    alt="ADVSMART IA" 
                    className="h-16" 
                  />
                </div>
              </div>
              
              <Card className="mt-8 border-0 shadow-none bg-transparent">
                <CardContent className="p-0">
                  <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-6">
                      <FormField
                        control={loginForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <div className="relative group">
                                <div className="absolute left-0 inset-y-0 flex items-center pl-3.5 pointer-events-none">
                                  <User className="h-[18px] w-[18px] text-muted-foreground group-focus-within:text-accent transition-colors" />
                                </div>
                                <Input 
                                  placeholder="Nome de usuário" 
                                  className="pl-10 h-12 bg-secondary/30 border-secondary focus:border-accent focus:bg-card transition-all"
                                  {...field} 
                                />
                              </div>
                            </FormControl>
                            <FormMessage className="flex items-center mt-1.5 text-xs">
                              <AlertTriangle className="h-3 w-3 mr-1.5" />
                              <span></span>
                            </FormMessage>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <div className="relative group">
                                <div className="absolute left-0 inset-y-0 flex items-center pl-3.5 pointer-events-none">
                                  <Lock className="h-[18px] w-[18px] text-muted-foreground group-focus-within:text-accent transition-colors" />
                                </div>
                                <Input 
                                  type="password" 
                                  placeholder="Sua senha" 
                                  className="pl-10 h-12 bg-secondary/30 border-secondary focus:border-accent focus:bg-card transition-all"
                                  onKeyDown={handleKeyPress}
                                  {...field} 
                                />
                              </div>
                            </FormControl>
                            <div className="flex justify-between mt-1.5">
                              <FormMessage className="flex items-center text-xs">
                                <AlertTriangle className="h-3 w-3 mr-1.5" />
                                <span></span>
                              </FormMessage>
                              {capsLockOn && (
                                <div className="flex items-center text-xs text-yellow-500">
                                  <AlertTriangle className="h-3 w-3 mr-1.5" />
                                  <span>Caps Lock ativado</span>
                                </div>
                              )}
                            </div>
                          </FormItem>
                        )}
                      />
                      
                      <div className="pt-2">
                        <Button 
                          type="submit" 
                          className={cn(
                            "w-full h-12 text-[15px] font-medium bg-accent hover:bg-accent/90",
                            "transition-all duration-300 relative overflow-hidden group"
                          )}
                          disabled={loginMutation.isPending}
                        >
                          <span className="relative z-10 flex items-center justify-center gap-2">
                            {loginMutation.isPending ? (
                              <>
                                <span>Autenticando</span>
                                <Loader2 className="h-4 w-4 animate-spin" />
                              </>
                            ) : (
                              <>
                                <span>Entrar</span>
                                <span className="group-hover:translate-x-1 transition-transform">→</span>
                              </>
                            )}
                          </span>
                          <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine" />
                        </Button>
                      </div>
                    </form>
                  </Form>
                  
                  <div className="mt-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      Precisa de ajuda? Entre em contato com o suporte técnico
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
