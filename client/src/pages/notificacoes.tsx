import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Bell, 
  CheckCircle2, 
  ClipboardList, 
  AlertCircle, 
  Calendar, 
  BanknoteIcon, 
  BadgeInfo, 
  Loader2,
  Search,
  SlidersHorizontal,
  XCircle,
  Check,
  Trash2,
  EyeOff
} from 'lucide-react';
import { format, isToday, isYesterday, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
} from "@/components/ui/alert-dialog";
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

interface Notification {
  id: number;
  usuario_id: number;
  tipo: string;
  titulo: string;
  mensagem: string;
  lida: boolean;
  url?: string;
  criado_em: string;
  entidade_id?: number;
  entidade_tipo?: string;
  icone?: string;
  prioridade?: string;
}

function getIconForType(tipo: string) {
  switch (tipo) {
    case 'pagamento':
      return <BanknoteIcon className="h-5 w-5 text-green-500" />;
    case 'financeiro':
      return <BanknoteIcon className="h-5 w-5 text-blue-500" />;
    case 'agenda':
      return <Calendar className="h-5 w-5 text-purple-500" />;
    case 'processo':
      return <ClipboardList className="h-5 w-5 text-amber-500" />;
    case 'alerta':
      return <AlertCircle className="h-5 w-5 text-red-500" />;
    case 'info':
      return <BadgeInfo className="h-5 w-5 text-cyan-500" />;
    default:
      return <Bell className="h-5 w-5 text-gray-500" />;
  }
}

function getPriorityColor(prioridade: string | undefined) {
  switch (prioridade) {
    case 'alta':
      return 'bg-red-100 text-red-800 border-red-300';
    case 'media':
      return 'bg-amber-100 text-amber-800 border-amber-300';
    case 'baixa':
      return 'bg-green-100 text-green-800 border-green-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
}

function formatDate(dateString: string | null) {
  if (!dateString) {
    return 'Data não disponível';
  }
  
  try {
    const date = parseISO(dateString);
    
    // Verificar se a data é válida
    if (isNaN(date.getTime())) {
      return 'Data inválida';
    }
    
    if (isToday(date)) {
      return `Hoje, ${format(date, 'HH:mm', { locale: ptBR })}`;
    } else if (isYesterday(date)) {
      return `Ontem, ${format(date, 'HH:mm', { locale: ptBR })}`;
    } else {
      return format(date, 'dd/MM/yyyy HH:mm', { locale: ptBR });
    }
  } catch (error) {
    console.error("Erro ao formatar data:", error, dateString);
    return 'Data inválida';
  }
}

export default function NotificacoesPage() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState('todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string | null>(null);
  const [filterPriority, setFilterPriority] = useState<string | null>(null);
  const [selectedNotifications, setSelectedNotifications] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [selectedForDelete, setSelectedForDelete] = useState<number[]>([]);

  // Fetch notifications
  const { data: notifications, isLoading } = useQuery<Notification[]>({
    queryKey: ['/api/notificacoes'],
    refetchInterval: 30000 // refetch every 30 seconds
  });

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/notificacoes/${id}/marcar-lida`, {
        method: 'PUT',
      });
      if (!response.ok) {
        throw new Error('Falha ao marcar notificação como lida');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notificacoes'] });
    },
    onError: (error) => {
      toast({
        title: 'Erro',
        description: `${error}`,
        variant: 'destructive',
      });
    }
  });

  // Mark as unread mutation
  const markAsUnreadMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/notificacoes/${id}/marcar-nao-lida`, {
        method: 'PUT',
      });
      if (!response.ok) {
        throw new Error('Falha ao marcar notificação como não lida');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notificacoes'] });
    },
    onError: (error) => {
      toast({
        title: 'Erro',
        description: `${error}`,
        variant: 'destructive',
      });
    }
  });

  // Delete notification mutation
  const deleteNotificationMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      const response = await fetch(`/api/notificacoes/excluir`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
      });
      if (!response.ok) {
        throw new Error('Falha ao excluir notificações');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notificacoes'] });
      setSelectedNotifications([]);
      toast({
        title: 'Notificações excluídas',
        description: 'As notificações selecionadas foram excluídas com sucesso.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Erro',
        description: `${error}`,
        variant: 'destructive',
      });
    }
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      const response = await fetch(`/api/notificacoes/marcar-lidas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
      });
      if (!response.ok) {
        throw new Error('Falha ao marcar notificações como lidas');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notificacoes'] });
      toast({
        title: 'Notificações atualizadas',
        description: 'As notificações selecionadas foram marcadas como lidas.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Erro',
        description: `${error}`,
        variant: 'destructive',
      });
    }
  });

  // Filter and sort notifications
  const filteredNotifications = notifications?.filter((notification) => {
    // Tab filter
    if (selectedTab === 'nao-lidas' && notification.lida) return false;
    if (selectedTab === 'lidas' && !notification.lida) return false;
    
    // Search filter
    if (searchTerm && !notification.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !notification.mensagem?.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    
    // Type filter
    if (filterType && filterType !== "todos" && notification.tipo !== filterType) return false;
    
    // Priority filter
    if (filterPriority && filterPriority !== "todas" && notification.prioridade !== filterPriority) return false;
    
    return true;
  }).sort((a, b) => {
    // Validar datas
    const dateA = a.criado_em ? new Date(a.criado_em).getTime() : 0;
    const dateB = b.criado_em ? new Date(b.criado_em).getTime() : 0;
    
    // Se as datas são inválidas (NaN), considerá-las como 0
    const validDateA = isNaN(dateA) ? 0 : dateA;
    const validDateB = isNaN(dateB) ? 0 : dateB;
    
    // Sort by date (newest first)
    return validDateB - validDateA;
  });

  // Toggle notification selection
  const toggleSelectNotification = (id: number) => {
    setSelectedNotifications(prev => 
      prev.includes(id) 
        ? prev.filter(notificationId => notificationId !== id)
        : [...prev, id]
    );
  };

  // Select all visible notifications
  const selectAllVisible = () => {
    if (filteredNotifications) {
      if (selectedNotifications.length === filteredNotifications.length) {
        setSelectedNotifications([]);
      } else {
        setSelectedNotifications(filteredNotifications.map(n => n.id));
      }
    }
  };

  // Handle batch operations
  const handleMarkSelectedAsRead = () => {
    if (selectedNotifications.length > 0) {
      markAllAsReadMutation.mutate(selectedNotifications);
    }
  };

  const handleDeleteSelected = () => {
    if (selectedNotifications.length > 0) {
      setSelectedForDelete(selectedNotifications);
      setConfirmDeleteOpen(true);
    }
  };

  const confirmDelete = () => {
    deleteNotificationMutation.mutate(selectedForDelete);
    setConfirmDeleteOpen(false);
  };

  // Handle click on notification
  const handleNotificationClick = (notification: Notification) => {
    // Mark as read if not already read
    if (!notification.lida) {
      markAsReadMutation.mutate(notification.id);
    }
    
    // Navigate to URL if present
    if (notification.url) {
      window.location.href = notification.url;
    }
  };

  // Group notifications by date
  const groupedNotifications: Record<string, Notification[]> = {};
  
  filteredNotifications?.forEach(notification => {
    try {
      // Se não tiver data, coloca em "Sem data"
      if (!notification.criado_em) {
        const key = "Sem data";
        if (!groupedNotifications[key]) {
          groupedNotifications[key] = [];
        }
        groupedNotifications[key].push(notification);
        return;
      }
      
      const date = parseISO(notification.criado_em);
      
      // Verificar se a data é válida
      if (isNaN(date.getTime())) {
        const key = "Sem data";
        if (!groupedNotifications[key]) {
          groupedNotifications[key] = [];
        }
        groupedNotifications[key].push(notification);
        return;
      }
      
      let key = "";
      
      if (isToday(date)) {
        key = "Hoje";
      } else if (isYesterday(date)) {
        key = "Ontem";
      } else {
        key = format(date, 'dd/MM/yyyy', { locale: ptBR });
      }
      
      if (!groupedNotifications[key]) {
        groupedNotifications[key] = [];
      }
      
      groupedNotifications[key].push(notification);
    } catch (error) {
      // Coloca notificações com erros no grupo "Sem data"
      console.error("Erro ao processar data:", error, notification);
      const key = "Sem data";
      if (!groupedNotifications[key]) {
        groupedNotifications[key] = [];
      }
      groupedNotifications[key].push(notification);
    }
  });

  return (
    <div className="container mx-auto py-4 lg:py-8 lg:pl-64">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Central de Notificações</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie todas as notificações do sistema em um único lugar
            </p>
          </div>
          
          <div className="flex items-center gap-2 self-end md:self-center">
            {selectedNotifications.length > 0 && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkSelectedAsRead}
                  disabled={markAllAsReadMutation.isPending}
                >
                  {markAllAsReadMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4 mr-2" />
                  )}
                  Marcar como lida
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDeleteSelected}
                  disabled={deleteNotificationMutation.isPending}
                >
                  {deleteNotificationMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-2" />
                  )}
                  Excluir
                </Button>
              </div>
            )}
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filtros
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex flex-col lg:flex-row justify-between gap-4">
              <div className="flex flex-col md:flex-row gap-2 w-full">
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar notificações..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                {showFilters && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="w-full md:w-auto">
                      <Select
                        value={filterType || ""}
                        onValueChange={(value) => setFilterType(value || null)}
                      >
                        <SelectTrigger className="w-full md:w-[180px]">
                          <SelectValue placeholder="Filtrar por tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todos">Todos os tipos</SelectItem>
                          <SelectItem value="pagamento">Pagamento</SelectItem>
                          <SelectItem value="financeiro">Financeiro</SelectItem>
                          <SelectItem value="agenda">Agenda</SelectItem>
                          <SelectItem value="processo">Processo</SelectItem>
                          <SelectItem value="alerta">Alerta</SelectItem>
                          <SelectItem value="info">Informação</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="w-full md:w-auto">
                      <Select
                        value={filterPriority || ""}
                        onValueChange={(value) => setFilterPriority(value || null)}
                      >
                        <SelectTrigger className="w-full md:w-[180px]">
                          <SelectValue placeholder="Filtrar por prioridade" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todas">Todas as prioridades</SelectItem>
                          <SelectItem value="alta">Alta</SelectItem>
                          <SelectItem value="media">Média</SelectItem>
                          <SelectItem value="baixa">Baixa</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center">
                <Tabs 
                  value={selectedTab} 
                  onValueChange={setSelectedTab}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="todas">Todas</TabsTrigger>
                    <TabsTrigger value="nao-lidas">Não lidas</TabsTrigger>
                    <TabsTrigger value="lidas">Lidas</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredNotifications?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium">Nenhuma notificação encontrada</h3>
                <p className="text-muted-foreground max-w-md mt-1">
                  Não existem notificações que correspondam aos filtros selecionados.
                </p>
              </div>
            ) : (
              <div className="mt-2">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="select-all" 
                      checked={filteredNotifications && filteredNotifications.length > 0 && 
                        selectedNotifications.length === filteredNotifications.length}
                      onCheckedChange={selectAllVisible}
                    />
                    <Label htmlFor="select-all" className="text-sm font-medium">
                      Selecionar todas
                    </Label>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {filteredNotifications?.length} notificações
                  </div>
                </div>
                
                <ScrollArea className="h-[500px] pr-4">
                  {Object.keys(groupedNotifications).map((dateGroup) => (
                    <div key={dateGroup} className="mb-6">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-sm font-medium text-muted-foreground">{dateGroup}</h3>
                        <div className="flex-1 h-[1px] bg-border"></div>
                      </div>
                      
                      <div className="space-y-2">
                        {groupedNotifications[dateGroup].map((notification) => (
                          <div 
                            key={notification.id}
                            className={`flex items-start gap-3 p-3 rounded-lg border hover:bg-accent/20 transition-colors relative ${
                              notification.lida ? 'bg-background' : 'bg-accent/10 border-accent/20'
                            }`}
                          >
                            <div className="flex items-center h-full pt-1">
                              <Checkbox 
                                checked={selectedNotifications.includes(notification.id)}
                                onCheckedChange={() => toggleSelectNotification(notification.id)}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </div>
                            
                            <div className="flex-shrink-0 mt-1">
                              {getIconForType(notification.tipo)}
                            </div>
                            
                            <div 
                              className="flex-1 cursor-pointer"
                              onClick={() => handleNotificationClick(notification)}
                            >
                              <div className="flex justify-between items-start">
                                <h4 className={`font-medium ${!notification.lida ? 'font-semibold' : ''}`}>
                                  {notification.titulo}
                                </h4>
                                
                                <div className="flex items-center gap-2">
                                  {notification.prioridade && (
                                    <Badge 
                                      variant="outline" 
                                      className={`text-xs px-2 py-0.5 ${getPriorityColor(notification.prioridade)}`}
                                    >
                                      {notification.prioridade === 'alta' ? 'Alta' : 
                                       notification.prioridade === 'media' ? 'Média' : 'Baixa'}
                                    </Badge>
                                  )}
                                  
                                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                                    {formatDate(notification.criado_em)}
                                  </span>
                                </div>
                              </div>
                              
                              <p className="text-sm text-muted-foreground mt-1">
                                {notification.mensagem}
                              </p>
                            </div>
                            
                            <div>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <SlidersHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {notification.lida ? (
                                    <DropdownMenuItem 
                                      onClick={() => markAsUnreadMutation.mutate(notification.id)}
                                    >
                                      <EyeOff className="h-4 w-4 mr-2" />
                                      Marcar como não lida
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem 
                                      onClick={() => markAsReadMutation.mutate(notification.id)}
                                    >
                                      <CheckCircle2 className="h-4 w-4 mr-2" />
                                      Marcar como lida
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuItem 
                                    onClick={() => {
                                      setSelectedForDelete([notification.id]);
                                      setConfirmDeleteOpen(true);
                                    }}
                                    className="text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Excluir
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </ScrollArea>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete confirmation dialog */}
      <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir notificações</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir {selectedForDelete.length === 1 ? 'esta notificação' : `estas ${selectedForDelete.length} notificações`}? 
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteNotificationMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}