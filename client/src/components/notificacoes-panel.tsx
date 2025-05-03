import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  Clock,
  AlertTriangle,
  CircleDollarSign,
  FileText,
  Calendar,
  Settings,
  Check,
  XCircle
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

interface Notificacao {
  id: number;
  titulo: string;
  mensagem: string;
  tipo: string;
  prioridade: string;
  link: string | null;
  data_criacao: string;
  data_expiracao: string | null;
  lida: boolean;
  contexto: any;
}

interface NotificacoesPanelProps {
  minimal?: boolean;
}

export function NotificacoesPanel({ minimal = false }: NotificacoesPanelProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("todas");
  const [selectedTipo, setSelectedTipo] = useState("todos");
  const [selectedPrioridade, setSelectedPrioridade] = useState("todas");

  const { data: notificacoesResponse, isLoading, error } = useQuery({
    queryKey: ["/api/notificacoes"],
    refetchInterval: 30000, // Atualiza a cada 30 segundos
    enabled: !!user, // Só executa a query se o usuário estiver autenticado
  });
  
  // Extrai as notificações da resposta da API de forma segura
  const notificacoes = notificacoesResponse?.rows || 
                       (Array.isArray(notificacoesResponse) ? notificacoesResponse : []);

  // Formatadores e utilidades
  const formatarDataRelativa = (data: string) => {
    if (!data) return "";
    
    const dataNotificacao = new Date(data);
    const agora = new Date();
    const diffMs = agora.getTime() - dataNotificacao.getTime();
    const diffMin = Math.round(diffMs / 60000);
    const diffHrs = Math.round(diffMs / 3600000);
    const diffDays = Math.round(diffMs / 86400000);
    
    if (diffMin < 60) {
      return `${diffMin} min atrás`;
    } else if (diffHrs < 24) {
      return `${diffHrs} h atrás`;
    } else if (diffDays <= 7) {
      return `${diffDays} ${diffDays === 1 ? 'dia' : 'dias'} atrás`;
    } else {
      return dataNotificacao.toLocaleDateString("pt-BR");
    }
  };

  const getIconForType = (tipo: string) => {
    switch (tipo) {
      case "financeiro":
        return <CircleDollarSign className="h-5 w-5 text-green-500" />;
      case "processo":
        return <FileText className="h-5 w-5 text-blue-500" />;
      case "agenda":
        return <Calendar className="h-5 w-5 text-purple-500" />;
      case "documento":
        return <FileText className="h-5 w-5 text-amber-500" />;
      case "sistema":
        return <Settings className="h-5 w-5 text-slate-500" />;
      case "alerta":
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default:
        return <Bell className="h-5 w-5 text-primary" />;
    }
  };

  const getPriorityColor = (prioridade: string) => {
    switch (prioridade) {
      case "alta":
        return "bg-red-500";
      case "media":
        return "bg-amber-500";
      case "baixa":
        return "bg-blue-500";
      default:
        return "bg-slate-500";
    }
  };

  // Manipuladores
  const handleMarcarComoLida = async (id: number) => {
    try {
      await apiRequest("PUT", `/api/notificacoes/${id}/marcar-lida`);
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes"] });
      
      toast({
        title: "Notificação marcada como lida",
        description: "A notificação foi atualizada com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao marcar notificação como lida:", error);
      toast({
        title: "Erro",
        description: "Não foi possível marcar a notificação como lida.",
        variant: "destructive",
      });
    }
  };

  const handleMarcarTodasComoLidas = async () => {
    try {
      await apiRequest("PUT", "/api/notificacoes/marcar-todas-lidas");
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes"] });
      
      toast({
        title: "Notificações atualizadas",
        description: "Todas as notificações foram marcadas como lidas.",
      });
    } catch (error) {
      console.error("Erro ao marcar todas notificações como lidas:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar as notificações.",
        variant: "destructive",
      });
    }
  };

  // Filtros e dados processados
  const notificacoesFiltradas = () => {
    if (!notificacoes || notificacoes.length === 0) return [];
    
    let filtered = [...notificacoes];
    
    // Filtro por status (lida/não lida)
    if (selectedTab === "nao-lidas") {
      filtered = filtered.filter(n => !n.lida);
    } else if (selectedTab === "lidas") {
      filtered = filtered.filter(n => n.lida);
    }
    
    // Filtro por tipo
    if (selectedTipo !== "todos") {
      filtered = filtered.filter(n => n.tipo === selectedTipo);
    }
    
    // Filtro por prioridade
    if (selectedPrioridade !== "todas") {
      filtered = filtered.filter(n => n.prioridade === selectedPrioridade);
    }
    
    return filtered;
  };

  const notificacoesAgrupadas = () => {
    const filtered = notificacoesFiltradas();
    
    // Agrupar por data (hoje, ontem, esta semana, mais antigas)
    const agora = new Date();
    const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
    const ontem = new Date(hoje);
    ontem.setDate(ontem.getDate() - 1);
    const inicioSemana = new Date(hoje);
    inicioSemana.setDate(hoje.getDate() - hoje.getDay());
    
    const grupos = {
      hoje: [] as Notificacao[],
      ontem: [] as Notificacao[],
      estaSemana: [] as Notificacao[],
      maisAntigas: [] as Notificacao[]
    };
    
    filtered.forEach(notif => {
      const dataNotif = new Date(notif.data_criacao);
      
      if (dataNotif >= hoje) {
        grupos.hoje.push(notif);
      } else if (dataNotif >= ontem) {
        grupos.ontem.push(notif);
      } else if (dataNotif >= inicioSemana) {
        grupos.estaSemana.push(notif);
      } else {
        grupos.maisAntigas.push(notif);
      }
    });
    
    return grupos;
  };

  const contarNaoLidas = () => {
    if (!notificacoes || notificacoes.length === 0) return 0;
    return notificacoes.filter(n => !n.lida).length;
  };

  // Template para renderização de notificação individual
  const renderNotificacao = (notif: Notificacao) => (
    <div 
      key={notif.id} 
      className={`p-3 border-b last:border-b-0 ${notif.lida ? "bg-background" : "bg-primary/5"} hover:bg-muted/30 transition-colors`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-1">{getIconForType(notif.tipo)}</div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-1">
            <h4 className={`font-medium text-sm ${!notif.lida ? "text-foreground" : "text-muted-foreground"}`}>
              {notif.titulo}
            </h4>
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${getPriorityColor(notif.prioridade)}`}></div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {formatarDataRelativa(notif.data_criacao)}
              </span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
            {notif.mensagem}
          </p>
          <div className="flex justify-between items-center mt-1">
            <div>
              <Badge variant="outline" className="text-xs">
                {notif.tipo.charAt(0).toUpperCase() + notif.tipo.slice(1)}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              {!notif.lida && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 px-2 text-xs"
                  onClick={() => handleMarcarComoLida(notif.id)}
                >
                  <Check className="h-3 w-3 mr-1" /> Marcar como lida
                </Button>
              )}
              {notif.link && (
                <Button variant="outline" size="sm" className="h-8 px-2 text-xs">
                  Ver detalhes
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Se o usuário não estiver autenticado, exibe uma mensagem
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[200px] p-4 text-center">
        <Bell className="h-10 w-10 text-muted-foreground mb-2" />
        <h3 className="text-lg font-medium">Faça login para ver suas notificações</h3>
        <p className="text-sm text-muted-foreground">
          É necessário estar autenticado para acessar as notificações.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[200px] p-4 text-center">
        <XCircle className="h-10 w-10 text-destructive mb-2" />
        <h3 className="text-lg font-medium">Erro ao carregar notificações</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Ocorreu um erro ao tentar carregar suas notificações.
        </p>
        <Button 
          variant="outline"
          onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/notificacoes"] })}
        >
          Tentar novamente
        </Button>
      </div>
    );
  }

  // Para o modo mínimo, mostrar apenas as 3 notificações mais recentes
  if (minimal) {
    // Se o usuário não estiver autenticado no modo minimal, exibir versão simplificada
    if (!user) {
      return (
        <div className="w-full max-w-md">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-medium flex items-center gap-2">
              <Bell className="h-4 w-4" /> Notificações recentes
            </h3>
          </div>
          <div className="border rounded-md overflow-hidden">
            <div className="p-4 text-center text-muted-foreground text-sm">
              Faça login para ver suas notificações.
            </div>
          </div>
        </div>
      );
    }
    
    const notificacoesRecentes = notificacoes.slice(0, 3) || [];
    
    return (
      <div className="w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-medium flex items-center gap-2">
            <Bell className="h-4 w-4" /> Notificações recentes
          </h3>
          <Button variant="link" size="sm" className="px-0 h-auto">
            Ver todas
          </Button>
        </div>
        <div className="border rounded-md overflow-hidden">
          {notificacoesRecentes.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground text-sm">
              Nenhuma notificação recente.
            </div>
          ) : (
            notificacoesRecentes.map(renderNotificacao)
          )}
        </div>
      </div>
    );
  }

  // Versão completa do painel
  const gruposNotificacoes = notificacoesAgrupadas();
  const quantidadeNaoLidas = contarNaoLidas();
  const quantidadeFiltradas = notificacoesFiltradas().length;

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
        <Tabs defaultValue={selectedTab} onValueChange={setSelectedTab} className="w-full sm:w-auto">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="todas">
              Todas
            </TabsTrigger>
            <TabsTrigger value="nao-lidas">
              Não lidas {quantidadeNaoLidas > 0 && <Badge className="ml-1">{quantidadeNaoLidas}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="lidas">
              Lidas
            </TabsTrigger>
          </TabsList>
        </Tabs>
        
        <div className="flex flex-col sm:flex-row gap-2">
          <Select value={selectedTipo} onValueChange={setSelectedTipo}>
            <SelectTrigger className="w-full sm:w-[150px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os tipos</SelectItem>
              <SelectItem value="processo">Processos</SelectItem>
              <SelectItem value="financeiro">Financeiro</SelectItem>
              <SelectItem value="documento">Documentos</SelectItem>
              <SelectItem value="agenda">Agenda</SelectItem>
              <SelectItem value="sistema">Sistema</SelectItem>
              <SelectItem value="alerta">Alertas</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedPrioridade} onValueChange={setSelectedPrioridade}>
            <SelectTrigger className="w-full sm:w-[150px]">
              <SelectValue placeholder="Prioridade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas prioridades</SelectItem>
              <SelectItem value="alta">Alta</SelectItem>
              <SelectItem value="media">Média</SelectItem>
              <SelectItem value="baixa">Baixa</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {/* Botão para marcar todas como lidas */}
      {quantidadeNaoLidas > 0 && (
        <div className="flex justify-end mb-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleMarcarTodasComoLidas}
            className="text-xs"
          >
            <Check className="mr-1 h-3.5 w-3.5" /> Marcar todas como lidas
          </Button>
        </div>
      )}
      
      {/* Lista de notificações */}
      <div className="border rounded-md overflow-hidden mb-4">
        {quantidadeFiltradas === 0 ? (
          <div className="p-8 text-center">
            <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-lg font-medium mb-1">Nenhuma notificação encontrada</h3>
            <p className="text-sm text-muted-foreground">
              Nenhuma notificação corresponde aos filtros selecionados.
            </p>
          </div>
        ) : (
          <>
            {gruposNotificacoes.hoje.length > 0 && (
              <div>
                <div className="px-3 py-2 bg-muted font-medium text-xs uppercase tracking-wider">
                  Hoje
                </div>
                {gruposNotificacoes.hoje.map(renderNotificacao)}
              </div>
            )}
            
            {gruposNotificacoes.ontem.length > 0 && (
              <div>
                <div className="px-3 py-2 bg-muted font-medium text-xs uppercase tracking-wider">
                  Ontem
                </div>
                {gruposNotificacoes.ontem.map(renderNotificacao)}
              </div>
            )}
            
            {gruposNotificacoes.estaSemana.length > 0 && (
              <div>
                <div className="px-3 py-2 bg-muted font-medium text-xs uppercase tracking-wider">
                  Esta Semana
                </div>
                {gruposNotificacoes.estaSemana.map(renderNotificacao)}
              </div>
            )}
            
            {gruposNotificacoes.maisAntigas.length > 0 && (
              <div>
                <div className="px-3 py-2 bg-muted font-medium text-xs uppercase tracking-wider">
                  Mais Antigas
                </div>
                {gruposNotificacoes.maisAntigas.map(renderNotificacao)}
              </div>
            )}
          </>
        )}
      </div>

      <div className="text-xs text-muted-foreground text-center">
        <p>
          As notificações são atualizadas automaticamente a cada 30 segundos.
          <br />
          Último carregamento: {new Date().toLocaleTimeString('pt-BR')}
        </p>
      </div>
    </div>
  );
}