import { useState } from "react";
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
  Smartphone,
  Save,
  Check
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function ConfiguracoesPage() {
  const { toast } = useToast();
  const [formState, setFormState] = useState({
    // Preferências gerais
    tema: "dark",
    idioma: "pt_BR",
    fuso: "America/Sao_Paulo",
    formato_data: "DD/MM/YYYY",
    formato_hora: "24h",
    
    // Notificações
    notif_email: true,
    notif_app: true,
    notif_sms: false,
    notif_compromissos: true,
    notif_processos: true,
    notif_financeiro: true,
    
    // Segurança
    autenticacao_dupla: false,
    exigir_senha_forte: true,
    bloqueio_tentativas: true,
    tempo_sessao: "30",
    
    // Email
    assinatura_email: "Atenciosamente,\n[Nome do Advogado]\n[Nome do Escritório]\nTel: [Telefone]",
    
    // Backup
    backup_auto: true,
    frequencia_backup: "diaria",
    reter_backup: "30"
  });
  
  const [isSaving, setIsSaving] = useState(false);
  
  const handleChange = (field: string, value: string | boolean | number) => {
    setFormState(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  const handleSave = () => {
    setIsSaving(true);
    // Simulação de salvamento
    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: "Configurações salvas",
        description: "Suas preferências foram atualizadas com sucesso.",
        variant: "default",
      });
    }, 1000);
  };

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
              <Button 
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2"
              >
                {isSaving ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    <span>Salvando...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Salvar alterações</span>
                  </>
                )}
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
                        value={formState.tema}
                        onValueChange={(value) => handleChange("tema", value)}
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
                        value={formState.idioma}
                        onValueChange={(value) => handleChange("idioma", value)}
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
                    
                    <div className="space-y-2">
                      <Label htmlFor="fuso">Fuso horário</Label>
                      <Select
                        value={formState.fuso}
                        onValueChange={(value) => handleChange("fuso", value)}
                      >
                        <SelectTrigger id="fuso">
                          <SelectValue placeholder="Selecione um fuso horário" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="America/Sao_Paulo">Brasília (GMT-3)</SelectItem>
                          <SelectItem value="America/Manaus">Manaus (GMT-4)</SelectItem>
                          <SelectItem value="America/Rio_Branco">Rio Branco (GMT-5)</SelectItem>
                          <SelectItem value="America/Noronha">Fernando de Noronha (GMT-2)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="formato_data">Formato de data</Label>
                        <Select
                          value={formState.formato_data}
                          onValueChange={(value) => handleChange("formato_data", value)}
                        >
                          <SelectTrigger id="formato_data">
                            <SelectValue placeholder="Formato de data" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="DD/MM/YYYY">DD/MM/AAAA</SelectItem>
                            <SelectItem value="MM/DD/YYYY">MM/DD/AAAA</SelectItem>
                            <SelectItem value="YYYY-MM-DD">AAAA-MM-DD</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="formato_hora">Formato de hora</Label>
                        <Select
                          value={formState.formato_hora}
                          onValueChange={(value) => handleChange("formato_hora", value)}
                        >
                          <SelectTrigger id="formato_hora">
                            <SelectValue placeholder="Formato de hora" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="12h">12h (AM/PM)</SelectItem>
                            <SelectItem value="24h">24h</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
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
                          checked={formState.notif_email}
                          onCheckedChange={(value) => handleChange("notif_email", value)}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="notif_app" className="text-base">Aplicativo</Label>
                          <p className="text-muted-foreground text-sm">Receber notificações no aplicativo</p>
                        </div>
                        <Switch 
                          id="notif_app" 
                          checked={formState.notif_app}
                          onCheckedChange={(value) => handleChange("notif_app", value)}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="notif_sms" className="text-base">SMS</Label>
                          <p className="text-muted-foreground text-sm">Receber notificações por SMS (podem ser aplicadas taxas)</p>
                        </div>
                        <Switch 
                          id="notif_sms" 
                          checked={formState.notif_sms}
                          onCheckedChange={(value) => handleChange("notif_sms", value)}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium">Tipos de notificação</h3>
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="notif_compromissos" className="text-base">Compromissos</Label>
                          <p className="text-muted-foreground text-sm">Lembretes de audiências, reuniões e prazos</p>
                        </div>
                        <Switch 
                          id="notif_compromissos" 
                          checked={formState.notif_compromissos}
                          onCheckedChange={(value) => handleChange("notif_compromissos", value)}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="notif_processos" className="text-base">Processos</Label>
                          <p className="text-muted-foreground text-sm">Atualizações de status e andamentos</p>
                        </div>
                        <Switch 
                          id="notif_processos" 
                          checked={formState.notif_processos}
                          onCheckedChange={(value) => handleChange("notif_processos", value)}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="notif_financeiro" className="text-base">Financeiro</Label>
                          <p className="text-muted-foreground text-sm">Pagamentos, recebimentos e faturas</p>
                        </div>
                        <Switch 
                          id="notif_financeiro" 
                          checked={formState.notif_financeiro}
                          onCheckedChange={(value) => handleChange("notif_financeiro", value)}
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
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="autenticacao_dupla" className="text-base">Autenticação em dois fatores</Label>
                      <p className="text-muted-foreground text-sm">Adicione uma camada extra de segurança</p>
                    </div>
                    <Switch 
                      id="autenticacao_dupla" 
                      checked={formState.autenticacao_dupla}
                      onCheckedChange={(value) => handleChange("autenticacao_dupla", value)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="exigir_senha_forte" className="text-base">Exigir senha forte</Label>
                      <p className="text-muted-foreground text-sm">Senhas devem ter no mínimo 8 caracteres, incluindo letras, números e símbolos</p>
                    </div>
                    <Switch 
                      id="exigir_senha_forte" 
                      checked={formState.exigir_senha_forte}
                      onCheckedChange={(value) => handleChange("exigir_senha_forte", value)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="bloqueio_tentativas" className="text-base">Bloquear após tentativas falhas</Label>
                      <p className="text-muted-foreground text-sm">Bloquear conta após 5 tentativas falhas de login</p>
                    </div>
                    <Switch 
                      id="bloqueio_tentativas" 
                      checked={formState.bloqueio_tentativas}
                      onCheckedChange={(value) => handleChange("bloqueio_tentativas", value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="tempo_sessao">Tempo de sessão (minutos)</Label>
                    <div className="flex items-center gap-4">
                      <Input
                        id="tempo_sessao"
                        type="number"
                        min="5"
                        max="240"
                        value={formState.tempo_sessao}
                        onChange={(e) => handleChange("tempo_sessao", e.target.value)}
                        className="max-w-[120px]"
                      />
                      <span className="text-sm text-muted-foreground">Tempo de inatividade até fazer logout automático</span>
                    </div>
                  </div>
                  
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
                      value={formState.assinatura_email}
                      onChange={(e) => handleChange("assinatura_email", e.target.value)}
                      className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <p className="text-sm text-muted-foreground">
                      Esta assinatura será adicionada automaticamente aos seus emails
                    </p>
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
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="backup_auto" className="text-base">Backup automático</Label>
                      <p className="text-muted-foreground text-sm">Realize backups automáticos dos seus dados</p>
                    </div>
                    <Switch 
                      id="backup_auto" 
                      checked={formState.backup_auto}
                      onCheckedChange={(value) => handleChange("backup_auto", value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="frequencia_backup">Frequência de backup</Label>
                    <Select
                      value={formState.frequencia_backup}
                      onValueChange={(value) => handleChange("frequencia_backup", value)}
                      disabled={!formState.backup_auto}
                    >
                      <SelectTrigger id="frequencia_backup">
                        <SelectValue placeholder="Selecione a frequência" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="diaria">Diária</SelectItem>
                        <SelectItem value="semanal">Semanal</SelectItem>
                        <SelectItem value="mensal">Mensal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="reter_backup">Reter backup por (dias)</Label>
                    <Select
                      value={formState.reter_backup}
                      onValueChange={(value) => handleChange("reter_backup", value)}
                      disabled={!formState.backup_auto}
                    >
                      <SelectTrigger id="reter_backup">
                        <SelectValue placeholder="Selecione o período" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">7 dias</SelectItem>
                        <SelectItem value="15">15 dias</SelectItem>
                        <SelectItem value="30">30 dias</SelectItem>
                        <SelectItem value="90">90 dias</SelectItem>
                        <SelectItem value="365">365 dias</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="pt-4 space-y-4">
                    <Button variant="outline" className="w-full sm:w-auto">
                      Fazer backup agora
                    </Button>
                    
                    <div className="text-sm text-muted-foreground">
                      Último backup realizado: <span className="font-medium">22/04/2025 às 02:30</span>
                    </div>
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
                    <h3 className="font-medium">Sistema de Gestão de Escritório de Advocacia</h3>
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
                  
                  <div className="pt-4 flex flex-col sm:flex-row gap-4">
                    <Button variant="outline">Termos de uso</Button>
                    <Button variant="outline">Política de privacidade</Button>
                    <Button variant="outline">Verificar atualizações</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}