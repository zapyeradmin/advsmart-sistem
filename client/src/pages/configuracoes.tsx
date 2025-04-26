import React from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { 
  Settings as SettingsIcon, 
  Bell, 
  Globe, 
  Palette, 
  Shield, 
  Database, 
  Users, 
  Mail, 
  Save
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ConfiguracoesPage: React.FC = () => {
  // Simplificado para evitar erros
  const [tema, setTema] = React.useState("dark");
  const [idioma, setIdioma] = React.useState("pt_BR");
  const [notificacaoEmail, setNotificacaoEmail] = React.useState(true);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <SettingsIcon className="h-7 w-7 text-accent" />
                Configurações
              </h1>
              <p className="text-muted-foreground">Configure o sistema de acordo com suas preferências</p>
            </div>
            <div className="flex items-center gap-3">
              <Button className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                <span>Salvar alterações</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Conteúdo */}
        <div className="mt-6">
          <Tabs defaultValue="geral">
            <TabsList className="mb-4">
              <TabsTrigger value="geral">Geral</TabsTrigger>
              <TabsTrigger value="notificacoes">Notificações</TabsTrigger>
              <TabsTrigger value="seguranca">Segurança</TabsTrigger>
              <TabsTrigger value="email">Email</TabsTrigger>
              <TabsTrigger value="backup">Backup</TabsTrigger>
              <TabsTrigger value="sobre">Sobre</TabsTrigger>
            </TabsList>
            
            {/* Aba de Preferências Gerais */}
            <TabsContent value="geral">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Palette className="h-5 w-5 text-primary" />
                      Aparência
                    </CardTitle>
                    <CardDescription>
                      Configure a aparência e o tema da aplicação
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="tema">Tema</Label>
                      <Select
                        value={tema}
                        onValueChange={setTema}
                      >
                        <SelectTrigger id="tema">
                          <SelectValue placeholder="Selecione um tema" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">Claro</SelectItem>
                          <SelectItem value="dark">Escuro</SelectItem>
                          <SelectItem value="system">Sistema</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-5 w-5 text-primary" />
                      Regionalização
                    </CardTitle>
                    <CardDescription>
                      Preferências de idioma e formatos regionais
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="idioma">Idioma</Label>
                      <Select
                        value={idioma}
                        onValueChange={setIdioma}
                      >
                        <SelectTrigger id="idioma">
                          <SelectValue placeholder="Selecione um idioma" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pt_BR">Português (Brasil)</SelectItem>
                          <SelectItem value="en_US">English (US)</SelectItem>
                          <SelectItem value="es_ES">Español</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Aba de Notificações */}
            <TabsContent value="notificacoes">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-primary" />
                    Preferências de Notificações
                  </CardTitle>
                  <CardDescription>
                    Configure como e quando deseja receber notificações do sistema
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium">Canais de notificação</h3>
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="notif_email" className="text-base">Email</Label>
                          <p className="text-muted-foreground text-sm">Receber notificações por email</p>
                        </div>
                        <Switch 
                          id="notif_email" 
                          checked={notificacaoEmail}
                          onCheckedChange={setNotificacaoEmail}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Aba de Segurança */}
            <TabsContent value="seguranca">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Configurações de Segurança
                  </CardTitle>
                  <CardDescription>
                    Configure as opções de segurança da conta e do sistema
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="pt-4">
                    <Button variant="outline" className="w-full sm:w-auto">
                      Alterar senha
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Aba de Email */}
            <TabsContent value="email">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-primary" />
                    Configurações de Email
                  </CardTitle>
                  <CardDescription>
                    Configure sua assinatura e preferências de email
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="assinatura_email">Assinatura de email</Label>
                    <textarea
                      id="assinatura_email"
                      rows={6}
                      defaultValue="Atenciosamente,\n[Nome do Advogado]\n[Nome do Escritório]\nTel: [Telefone]"
                      className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Aba de Backup */}
            <TabsContent value="backup">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-primary" />
                    Configurações de Backup
                  </CardTitle>
                  <CardDescription>
                    Configure as opções de backup dos seus dados
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="pt-4">
                    <Button variant="outline" className="w-full sm:w-auto">
                      Fazer backup agora
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Aba Sobre */}
            <TabsContent value="sobre">
              <Card>
                <CardHeader>
                  <CardTitle>Sobre o Sistema</CardTitle>
                  <CardDescription>
                    Informações sobre o sistema de gestão de escritório de advocacia
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-1">
                    <h3 className="font-medium">ADVSMART IA - Sistema de Gestão de Escritório de Advocacia</h3>
                    <p className="text-sm text-muted-foreground">Versão 1.0.0</p>
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="font-medium">Desenvolvido por</h3>
                    <p className="text-sm text-muted-foreground">Equipe de Desenvolvimento</p>
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="font-medium">Contato para suporte</h3>
                    <p className="text-sm text-muted-foreground">suporte@escritorioadvocacia.com.br</p>
                    <p className="text-sm text-muted-foreground">(11) 9999-9999</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default ConfiguracoesPage;