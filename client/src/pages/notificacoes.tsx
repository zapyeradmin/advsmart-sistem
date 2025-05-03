import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertCircle,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  Eye,
  Filter,
  FileText,
  Link2,
  MoreVertical,
  Search,
  SlidersHorizontal,
  TrashIcon,
  User,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import Layout from "@/components/layout";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Interface para notificações
interface Notificacao {
  id: number;
  titulo: string;
  mensagem: string;
  tipo: string;
  prioridade: string;
  link: string | null;
  usuario_id: number | null;
  contexto: any | null;
  data_criacao: string;
  data_expiracao: string | null;
  lida: boolean;
  registro_leitura_id: number | null;
}

// Componente principal da página de notificações
export default function NotificacoesPage() {
  const [filtroTipo, setFiltroTipo] = useState<string>("todos");
  const [filtroPrioridade, setFiltroPrioridade] = useState<string>("todos");
  const [filtroStatus, setFiltroStatus] = useState<string>("todos");
  const [termoBusca, setTermoBusca] = useState<string>("");
  const [selecionadas, setSelecionadas] = useState<number[]>([]);
  const [todasSelecionadas, setTodasSelecionadas] = useState(false);
  
  const [_, navigate] = useLocation();

  // Buscar todas as notificações
  const { data: notificacoes, isLoading, isError, refetch } = useQuery<Notificacao[]>({
    queryKey: ["/api/notificacoes/todas"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/notificacoes/todas");
      if (!response.ok) {
        throw new Error("Erro ao buscar notificações");
      }
      return await response.json();
    },
  });

  // Função para obter dados da API
  const getQueryFn = async (url: string) => {
    const response = await apiRequest("GET", url);
    if (!response.ok) {
      throw new Error("Erro ao buscar dados");
    }
    const data = await response.json();
    return data;
  };

  // Marcar notificação como lida
  const marcarComoLidaMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/notificacoes/${id}/lida`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes/todas"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes/nao-lidas"] });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erro",
        description: `Não foi possível marcar a notificação como lida: ${error.message}`
      });
    }
  });

  // Marcar notificação como não lida
  const marcarComoNaoLidaMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/notificacoes/${id}/nao-lida`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes/todas"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes/nao-lidas"] });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erro",
        description: `Não foi possível marcar a notificação como não lida: ${error.message}`
      });
    }
  });

  // Excluir notificação
  const excluirNotificacaoMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/notificacoes/${id}`);
      if (!res.ok) {
        throw new Error("Erro ao excluir notificação");
      }
      return id;
    },
    onSuccess: () => {
      setSelecionadas([]);
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes/todas"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes/nao-lidas"] });
      toast({
        title: "Sucesso",
        description: "Notificação excluída com sucesso"
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erro",
        description: `Não foi possível excluir a notificação: ${error.message}`
      });
    }
  });

  // Excluir múltiplas notificações
  const excluirMultiplasNotificacoesMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      const res = await apiRequest("POST", "/api/notificacoes/excluir-multiplas", { ids });
      if (!res.ok) {
        throw new Error("Erro ao excluir notificações");
      }
      return ids;
    },
    onSuccess: () => {
      setSelecionadas([]);
      setTodasSelecionadas(false);
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes/todas"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes/nao-lidas"] });
      toast({
        title: "Sucesso",
        description: "Notificações excluídas com sucesso"
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erro",
        description: `Não foi possível excluir as notificações: ${error.message}`
      });
    }
  });

  // Marcar múltiplas notificações como lidas
  const marcarMultiplasComoLidasMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      const res = await apiRequest("POST", "/api/notificacoes/marcar-multiplas-lidas", { ids });
      if (!res.ok) {
        throw new Error("Erro ao marcar notificações como lidas");
      }
      return ids;
    },
    onSuccess: () => {
      setSelecionadas([]);
      setTodasSelecionadas(false);
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes/todas"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notificacoes/nao-lidas"] });
      toast({
        title: "Sucesso",
        description: "Notificações marcadas como lidas com sucesso"
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erro",
        description: `Não foi possível marcar as notificações como lidas: ${error.message}`
      });
    }
  });

  // Filtrar as notificações de acordo com os critérios selecionados
  const notificacoesFiltradas = notificacoes?.filter(notificacao => {
    // Filtro por tipo
    if (filtroTipo !== "todos" && notificacao.tipo !== filtroTipo) {
      return false;
    }
    
    // Filtro por prioridade
    if (filtroPrioridade !== "todos" && notificacao.prioridade !== filtroPrioridade) {
      return false;
    }
    
    // Filtro por status (lida/não lida)
    if (filtroStatus === "lidas" && !notificacao.lida) {
      return false;
    }
    if (filtroStatus === "nao-lidas" && notificacao.lida) {
      return false;
    }
    
    // Filtro por termo de busca (no título ou na mensagem)
    if (termoBusca && !notificacao.titulo.toLowerCase().includes(termoBusca.toLowerCase()) && 
        !notificacao.mensagem.toLowerCase().includes(termoBusca.toLowerCase())) {
      return false;
    }
    
    return true;
  }) || [];

  // Função para navegar para o link da notificação
  const navegarParaLink = (notificacao: Notificacao) => {
    if (notificacao.link) {
      navigate(notificacao.link);
      
      // Se não estiver lida, marcar como lida
      if (!notificacao.lida) {
        marcarComoLidaMutation.mutate(notificacao.id);
      }
    }
  };

  // Função para formatar a data
  const formatarData = (dataString: string) => {
    const data = new Date(dataString);
    return format(data, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
  };

  // Função para renderizar o ícone do tipo de notificação
  const renderIconeTipo = (tipo: string) => {
    switch (tipo) {
      case "financeiro":
        return <CreditCard className="w-4 h-4 text-green-500" />;
      case "agenda":
        return <Calendar className="w-4 h-4 text-blue-500" />;
      case "audiencia":
        return <User className="w-4 h-4 text-purple-500" />;
      case "prazo":
        return <Clock className="w-4 h-4 text-amber-500" />;
      case "documento":
        return <FileText className="w-4 h-4 text-cyan-600" />;
      case "sistema":
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
      default:
        return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  // Função para renderizar o nome do tipo de notificação
  const getNomeTipo = (tipo: string) => {
    switch (tipo) {
      case "financeiro":
        return "Financeiro";
      case "agenda":
        return "Agenda";
      case "audiencia":
        return "Audiência";
      case "prazo":
        return "Prazo";
      case "documento":
        return "Documento";
      case "sistema":
        return "Sistema";
      default:
        return "Outro";
    }
  };

  // Função para renderizar a badge da prioridade
  const renderBadgePrioridade = (prioridade: string) => {
    switch (prioridade) {
      case "alta":
        return <Badge variant="destructive">Alta</Badge>;
      case "media":
        return <Badge variant="default">Média</Badge>;
      case "baixa":
        return <Badge variant="outline">Baixa</Badge>;
      default:
        return <Badge variant="outline">Padrão</Badge>;
    }
  };

  // Gerenciar a seleção de todas as notificações
  useEffect(() => {
    if (todasSelecionadas) {
      setSelecionadas(notificacoesFiltradas.map(n => n.id));
    } else if (selecionadas.length === notificacoesFiltradas.length) {
      setSelecionadas([]);
    }
  }, [todasSelecionadas]);

  // Verificar se todas as notificações estão selecionadas para atualizar o estado do checkbox "selecionar todos"
  useEffect(() => {
    if (notificacoesFiltradas.length > 0 && selecionadas.length === notificacoesFiltradas.length) {
      setTodasSelecionadas(true);
    } else {
      setTodasSelecionadas(false);
    }
  }, [selecionadas, notificacoesFiltradas]);

  // Função para lidar com a seleção de uma notificação
  const handleSelecionar = (id: number, checked: boolean) => {
    if (checked) {
      setSelecionadas(prev => [...prev, id]);
    } else {
      setSelecionadas(prev => prev.filter(item => item !== id));
    }
  };

  return (
    <Layout>
      <div className="container py-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Central de Notificações</h1>
            <p className="text-muted-foreground">
              Gerencie todas as suas notificações do sistema
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            {selecionadas.length > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => marcarMultiplasComoLidasMutation.mutate(selecionadas)}
                  disabled={marcarMultiplasComoLidasMutation.isPending}
                >
                  <Check className="w-4 h-4 mr-1" />
                  Marcar como lidas ({selecionadas.length})
                </Button>
                
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => excluirMultiplasNotificacoesMutation.mutate(selecionadas)}
                  disabled={excluirMultiplasNotificacoesMutation.isPending}
                >
                  <TrashIcon className="w-4 h-4 mr-1" />
                  Excluir ({selecionadas.length})
                </Button>
                
                <Separator orientation="vertical" className="h-6" />
              </>
            )}
            
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Atualizar
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Não lidas</CardTitle>
              <CardDescription>Notificações pendentes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {notificacoes?.filter(n => !n.lida).length || 0}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Alta prioridade</CardTitle>
              <CardDescription>Atenção necessária</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">
                {notificacoes?.filter(n => n.prioridade === "alta").length || 0}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Financeiras</CardTitle>
              <CardDescription>Pagamentos e cobranças</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">
                {notificacoes?.filter(n => n.tipo === "financeiro").length || 0}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Prazos e Audiências</CardTitle>
              <CardDescription>Compromissos importantes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-500">
                {notificacoes?.filter(n => n.tipo === "prazo" || n.tipo === "audiencia" || n.tipo === "agenda").length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
          <div className="md:col-span-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar notificações..."
                className="pl-8"
                value={termoBusca}
                onChange={(e) => setTermoBusca(e.target.value)}
              />
            </div>
          </div>
          
          <div className="md:col-span-2">
            <Select 
              value={filtroTipo} 
              onValueChange={setFiltroTipo}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os tipos</SelectItem>
                <SelectItem value="financeiro">Financeiro</SelectItem>
                <SelectItem value="agenda">Agenda</SelectItem>
                <SelectItem value="audiencia">Audiência</SelectItem>
                <SelectItem value="prazo">Prazo</SelectItem>
                <SelectItem value="documento">Documento</SelectItem>
                <SelectItem value="sistema">Sistema</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="md:col-span-2">
            <Select 
              value={filtroPrioridade} 
              onValueChange={setFiltroPrioridade}
            >
              <SelectTrigger>
                <SelectValue placeholder="Prioridade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todas as prioridades</SelectItem>
                <SelectItem value="alta">Alta</SelectItem>
                <SelectItem value="media">Média</SelectItem>
                <SelectItem value="baixa">Baixa</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="md:col-span-2">
            <Select 
              value={filtroStatus} 
              onValueChange={setFiltroStatus}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todas</SelectItem>
                <SelectItem value="lidas">Lidas</SelectItem>
                <SelectItem value="nao-lidas">Não lidas</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="md:col-span-2">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                setFiltroTipo("todos");
                setFiltroPrioridade("todos");
                setFiltroStatus("todos");
                setTermoBusca("");
              }}
            >
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Limpar filtros
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-8">
            <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full"></div>
          </div>
        ) : isError ? (
          <Card className="p-8 text-center">
            <AlertCircle className="w-10 h-10 text-destructive mx-auto mb-4" />
            <h3 className="text-lg font-medium">Erro ao carregar notificações</h3>
            <p className="text-muted-foreground mt-2">
              Ocorreu um erro ao buscar as notificações. Tente novamente mais tarde.
            </p>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={() => refetch()}
            >
              Tentar novamente
            </Button>
          </Card>
        ) : notificacoesFiltradas.length === 0 ? (
          <Card className="p-8 text-center">
            <Bell className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium">Nenhuma notificação encontrada</h3>
            <p className="text-muted-foreground mt-2">
              {termoBusca || filtroTipo !== "todos" || filtroPrioridade !== "todos" || filtroStatus !== "todos"
                ? "Não há notificações correspondentes aos filtros selecionados."
                : "Você não possui notificações no momento."}
            </p>
            {(termoBusca || filtroTipo !== "todos" || filtroPrioridade !== "todos" || filtroStatus !== "todos") && (
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => {
                  setFiltroTipo("todos");
                  setFiltroPrioridade("todos");
                  setFiltroStatus("todos");
                  setTermoBusca("");
                }}
              >
                Limpar filtros
              </Button>
            )}
          </Card>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={todasSelecionadas}
                      onCheckedChange={(checked) => {
                        setTodasSelecionadas(!!checked);
                      }}
                    />
                  </TableHead>
                  <TableHead className="w-[80px]">Tipo</TableHead>
                  <TableHead>Notificação</TableHead>
                  <TableHead className="w-[120px]">Prioridade</TableHead>
                  <TableHead className="w-[180px]">Data</TableHead>
                  <TableHead className="w-[80px]">Status</TableHead>
                  <TableHead className="w-[100px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {notificacoesFiltradas.map((notificacao) => (
                  <TableRow 
                    key={notificacao.id} 
                    className={`
                      cursor-pointer 
                      ${!notificacao.lida ? "bg-slate-50" : ""}
                      ${selecionadas.includes(notificacao.id) ? "bg-primary/5" : ""}
                    `}
                    onClick={() => navegarParaLink(notificacao)}
                  >
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={selecionadas.includes(notificacao.id)}
                        onCheckedChange={(checked) => {
                          handleSelecionar(notificacao.id, !!checked);
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="flex justify-center">
                              {renderIconeTipo(notificacao.tipo)}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{getNomeTipo(notificacao.tipo)}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {notificacao.titulo}
                          {!notificacao.lida && (
                            <Badge variant="secondary" className="ml-2 h-5 py-0">Nova</Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground truncate max-w-md">
                          {notificacao.mensagem}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {renderBadgePrioridade(notificacao.prioridade)}
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatarData(notificacao.data_criacao)}
                    </TableCell>
                    <TableCell>
                      {notificacao.lida ? (
                        <Badge variant="outline" className="flex items-center">
                          <Check className="w-3 h-3 mr-1" />
                          Lida
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="flex items-center">
                          <Eye className="w-3 h-3 mr-1" />
                          Não lida
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end">
                        {notificacao.link && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => navegarParaLink(notificacao)}
                                >
                                  <Link2 className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Ir para o conteúdo</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            
                            {!notificacao.lida ? (
                              <DropdownMenuItem 
                                onClick={() => marcarComoLidaMutation.mutate(notificacao.id)}
                              >
                                <Check className="w-4 h-4 mr-2" />
                                Marcar como lida
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem 
                                onClick={() => marcarComoNaoLidaMutation.mutate(notificacao.id)}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                Marcar como não lida
                              </DropdownMenuItem>
                            )}
                            
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => excluirNotificacaoMutation.mutate(notificacao.id)}
                            >
                              <TrashIcon className="w-4 h-4 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </Layout>
  );
}