import React, { useState } from 'react';
import { Link } from 'wouter';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Bell, 
  Check, 
  X, 
  CheckCheck, 
  Trash2, 
  Filter, 
  ChevronDown,
  Settings,
  AlertTriangle,
  MessageSquare,
  FileClock,
  FileText,
  DollarSign,
  LightbulbIcon
} from 'lucide-react';
import { Button } from './button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import { Separator } from './separator';
import { ScrollArea } from './scroll-area';
import { Badge } from './badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem
} from './dropdown-menu';
import { useNotifications, NotificationType } from '@/hooks/use-notifications';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

// Função de utilidade para obter o nome do tipo de notificação
const getTypeName = (type: NotificationType): string => {
  switch (type) {
    case 'tarefa': return 'Tarefa';
    case 'processo': return 'Processo';
    case 'comunicacao': return 'Comunicação';
    case 'financeiro': return 'Financeiro';
    case 'documento': return 'Documento';
    case 'sistema': return 'Sistema';
    case 'recomendacao': return 'Recomendação';
    default: return 'Outro';
  }
};

// Função para obter o ícone do tipo de notificação
const getTypeIcon = (type: NotificationType) => {
  switch (type) {
    case 'tarefa': return <FileClock className="h-4 w-4" />;
    case 'processo': return <FileText className="h-4 w-4" />;
    case 'comunicacao': return <MessageSquare className="h-4 w-4" />;
    case 'financeiro': return <DollarSign className="h-4 w-4" />;
    case 'documento': return <FileText className="h-4 w-4" />;
    case 'sistema': return <AlertTriangle className="h-4 w-4" />;
    case 'recomendacao': return <LightbulbIcon className="h-4 w-4" />;
    default: return <Bell className="h-4 w-4" />;
  }
};

// Função para obter classe de cor de acordo com a prioridade
const getPriorityColorClass = (priority: string): string => {
  switch (priority) {
    case 'baixa': return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300';
    case 'media': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300';
    case 'alta': return 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300';
    case 'urgente': return 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300';
    default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
  }
};

export function NotificationPanel() {
  const { state, markAsRead, markAllAsRead, removeNotification } = useNotifications();
  const [activeTab, setActiveTab] = useState<string>("todas");
  const [filters, setFilters] = useState<{
    tipos: NotificationType[];
    prioridades: string[];
  }>({
    tipos: [],
    prioridades: []
  });

  // Filtrar notificações com base nos critérios selecionados
  const getFilteredNotifications = () => {
    let filtered = [...state.notifications];
    
    // Filtrar por tipo de notificação
    if (filters.tipos.length > 0) {
      filtered = filtered.filter(n => filters.tipos.includes(n.tipo));
    }
    
    // Filtrar por prioridade
    if (filters.prioridades.length > 0) {
      filtered = filtered.filter(n => filters.prioridades.includes(n.prioridade));
    }
    
    // Filtrar por status (lida/não lida) com base na aba ativa
    if (activeTab === 'nao-lidas') {
      filtered = filtered.filter(n => !n.lida);
    } else if (activeTab === 'lidas') {
      filtered = filtered.filter(n => n.lida);
    }
    
    return filtered;
  };

  const filteredNotifications = getFilteredNotifications();
  const hasFilters = filters.tipos.length > 0 || filters.prioridades.length > 0;
  const unreadCount = state.notifications.filter(n => !n.lida).length;

  // Alternar um filtro de tipo
  const toggleTypeFilter = (type: NotificationType) => {
    setFilters(prev => {
      if (prev.tipos.includes(type)) {
        return { ...prev, tipos: prev.tipos.filter(t => t !== type) };
      } else {
        return { ...prev, tipos: [...prev.tipos, type] };
      }
    });
  };

  // Alternar um filtro de prioridade
  const togglePriorityFilter = (priority: string) => {
    setFilters(prev => {
      if (prev.prioridades.includes(priority)) {
        return { ...prev, prioridades: prev.prioridades.filter(p => p !== priority) };
      } else {
        return { ...prev, prioridades: [...prev.prioridades, priority] };
      }
    });
  };

  // Limpar todos os filtros
  const clearFilters = () => {
    setFilters({ tipos: [], prioridades: [] });
  };

  // Manipular "marcar como lido"
  const handleMarkAsRead = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    markAsRead(id);
    toast({
      title: "Notificação marcada como lida",
      variant: "default",
    });
  };

  // Manipular "marcar todas como lidas"
  const handleMarkAllAsRead = () => {
    markAllAsRead();
    toast({
      title: "Todas as notificações foram marcadas como lidas",
      variant: "default",
    });
  };

  // Manipular "remover notificação"
  const handleRemove = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    removeNotification(id);
    toast({
      title: "Notificação removida",
      variant: "default",
    });
  };

  return (
    <div className="w-[400px] max-w-full flex flex-col h-full">
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="font-semibold text-lg flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notificações
          {unreadCount > 0 && (
            <Badge variant="destructive" className="ml-2 rounded-full">
              {unreadCount}
            </Badge>
          )}
        </h2>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Filtrar notificações">
                <Filter className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Filtrar por tipo</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={filters.tipos.includes('tarefa')}
                onCheckedChange={() => toggleTypeFilter('tarefa')}
              >
                <FileClock className="h-4 w-4 mr-2 text-blue-500" />
                Tarefas
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.tipos.includes('processo')}
                onCheckedChange={() => toggleTypeFilter('processo')}
              >
                <FileText className="h-4 w-4 mr-2 text-violet-500" />
                Processos
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.tipos.includes('comunicacao')}
                onCheckedChange={() => toggleTypeFilter('comunicacao')}
              >
                <MessageSquare className="h-4 w-4 mr-2 text-green-500" />
                Comunicação
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.tipos.includes('financeiro')}
                onCheckedChange={() => toggleTypeFilter('financeiro')}
              >
                <DollarSign className="h-4 w-4 mr-2 text-yellow-500" />
                Financeiro
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.tipos.includes('documento')}
                onCheckedChange={() => toggleTypeFilter('documento')}
              >
                <FileText className="h-4 w-4 mr-2 text-orange-500" />
                Documentos
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.tipos.includes('sistema')}
                onCheckedChange={() => toggleTypeFilter('sistema')}
              >
                <AlertTriangle className="h-4 w-4 mr-2 text-red-500" />
                Sistema
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.tipos.includes('recomendacao')}
                onCheckedChange={() => toggleTypeFilter('recomendacao')}
              >
                <LightbulbIcon className="h-4 w-4 mr-2 text-cyan-500" />
                Recomendações
              </DropdownMenuCheckboxItem>
              
              <DropdownMenuLabel className="mt-2">Filtrar por prioridade</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={filters.prioridades.includes('baixa')}
                onCheckedChange={() => togglePriorityFilter('baixa')}
              >
                <span className="w-3 h-3 rounded-full bg-blue-500 mr-2" />
                Baixa
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.prioridades.includes('media')}
                onCheckedChange={() => togglePriorityFilter('media')}
              >
                <span className="w-3 h-3 rounded-full bg-yellow-500 mr-2" />
                Média
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.prioridades.includes('alta')}
                onCheckedChange={() => togglePriorityFilter('alta')}
              >
                <span className="w-3 h-3 rounded-full bg-orange-500 mr-2" />
                Alta
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={filters.prioridades.includes('urgente')}
                onCheckedChange={() => togglePriorityFilter('urgente')}
              >
                <span className="w-3 h-3 rounded-full bg-red-500 mr-2" />
                Urgente
              </DropdownMenuCheckboxItem>
              
              {hasFilters && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={clearFilters} className="justify-center">
                    Limpar filtros
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Link href="/configuracoes?tab=notificacoes">
            <Button variant="ghost" size="icon" aria-label="Configurações de notificações">
              <Settings className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      <Tabs defaultValue="todas" value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="px-4 pt-2">
          <TabsList className="w-full">
            <TabsTrigger value="todas" className="flex-1">Todas</TabsTrigger>
            <TabsTrigger value="nao-lidas" className="flex-1">Não lidas {unreadCount > 0 && `(${unreadCount})`}</TabsTrigger>
            <TabsTrigger value="lidas" className="flex-1">Lidas</TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="todas" className="flex-1 p-0 mt-0">
          <NotificationList 
            notifications={filteredNotifications}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            onRemove={handleRemove}
          />
        </TabsContent>
        
        <TabsContent value="nao-lidas" className="flex-1 p-0 mt-0">
          <NotificationList 
            notifications={filteredNotifications}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            onRemove={handleRemove}
          />
        </TabsContent>
        
        <TabsContent value="lidas" className="flex-1 p-0 mt-0">
          <NotificationList 
            notifications={filteredNotifications}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            onRemove={handleRemove}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface NotificationListProps {
  notifications: any[];
  onMarkAsRead: (id: string, e?: React.MouseEvent) => void;
  onMarkAllAsRead: () => void;
  onRemove: (id: string, e?: React.MouseEvent) => void;
}

function NotificationList({ 
  notifications, 
  onMarkAsRead, 
  onMarkAllAsRead, 
  onRemove 
}: NotificationListProps) {
  // Mostrar mensagem de lista vazia
  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <Bell className="h-12 w-12 text-muted-foreground mb-3 opacity-20" />
        <h3 className="font-medium text-lg">Nenhuma notificação</h3>
        <p className="text-muted-foreground mt-1">
          Não há notificações para exibir no momento.
        </p>
      </div>
    );
  }

  // Agrupar notificações por data
  const groupedNotifications: Record<string, any[]> = {};
  
  notifications.forEach(notification => {
    const date = new Date(notification.data);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    let dateKey: string;
    
    if (date.toDateString() === today.toDateString()) {
      dateKey = 'Hoje';
    } else if (date.toDateString() === yesterday.toDateString()) {
      dateKey = 'Ontem';
    } else {
      dateKey = format(date, 'dd/MM/yyyy', { locale: ptBR });
    }
    
    if (!groupedNotifications[dateKey]) {
      groupedNotifications[dateKey] = [];
    }
    
    groupedNotifications[dateKey].push(notification);
  });
  
  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center px-4 py-2 border-b">
        <p className="text-sm text-muted-foreground">
          {notifications.length} notificações
        </p>
        {notifications.some(n => !n.lida) && (
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 text-xs flex items-center"
            onClick={onMarkAllAsRead}
          >
            <CheckCheck className="h-3.5 w-3.5 mr-1" />
            Marcar todas como lidas
          </Button>
        )}
      </div>
      
      <ScrollArea className="flex-1">
        {Object.entries(groupedNotifications).map(([date, items]) => (
          <div key={date} className="pt-2">
            <div className="px-4 py-1">
              <p className="text-xs font-medium text-muted-foreground">{date}</p>
            </div>
            
            <div className="divide-y">
              {items.map(notification => (
                <NotificationItem 
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={onMarkAsRead}
                  onRemove={onRemove}
                />
              ))}
            </div>
          </div>
        ))}
      </ScrollArea>
    </div>
  );
}

interface NotificationItemProps {
  notification: any;
  onMarkAsRead: (id: string, e?: React.MouseEvent) => void;
  onRemove: (id: string, e?: React.MouseEvent) => void;
}

function NotificationItem({ notification, onMarkAsRead, onRemove }: NotificationItemProps) {
  // Formatar a hora
  const formattedTime = format(new Date(notification.data), 'HH:mm', { locale: ptBR });
  
  // Determinar a classe com base no status de lida
  const itemClass = cn(
    "py-3 px-4 hover:bg-muted/50 transition-colors relative",
    notification.lida ? "bg-transparent" : "bg-primary/5"
  );
  
  // Bloco de conteúdo clicável
  const content = (
    <div className={itemClass}>
      <div className="flex items-start">
        <div className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center mr-3 flex-shrink-0",
          getPriorityColorClass(notification.prioridade)
        )}>
          {getTypeIcon(notification.tipo)}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className={cn(
              "font-medium text-sm",
              !notification.lida && "text-foreground",
              notification.lida && "text-muted-foreground"
            )}>
              {notification.titulo}
            </h4>
            <span className="text-xs text-muted-foreground whitespace-nowrap flex-shrink-0">
              {formattedTime}
            </span>
          </div>
          
          <p className={cn(
            "text-sm mt-1 line-clamp-2",
            !notification.lida && "text-foreground",
            notification.lida && "text-muted-foreground"
          )}>
            {notification.mensagem}
          </p>
          
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="text-xs px-1.5 py-0 h-5">
              {getTypeName(notification.tipo)}
            </Badge>
            
            {notification.contexto?.entidadeTipo && (
              <Badge variant="outline" className="text-xs px-1.5 py-0 h-5">
                {notification.contexto.entidadeTipo}
              </Badge>
            )}
            
            <Badge 
              className={cn(
                "text-xs px-1.5 py-0 h-5",
                notification.prioridade === 'baixa' && "bg-blue-100 text-blue-700 hover:bg-blue-100 border-none",
                notification.prioridade === 'media' && "bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-none",
                notification.prioridade === 'alta' && "bg-orange-100 text-orange-700 hover:bg-orange-100 border-none",
                notification.prioridade === 'urgente' && "bg-red-100 text-red-700 hover:bg-red-100 border-none"
              )}
            >
              {notification.prioridade.charAt(0).toUpperCase() + notification.prioridade.slice(1)}
            </Badge>
          </div>
        </div>
      </div>
      
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex">
        {!notification.lida && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={(e) => onMarkAsRead(notification.id, e)}
            aria-label="Marcar como lida"
          >
            <Check className="h-3.5 w-3.5" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={(e) => onRemove(notification.id, e)}
          aria-label="Remover"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
  
  // Se tiver link, envolver em componente Link
  return notification.link ? (
    <Link 
      href={notification.link} 
      className="group block"
      onClick={() => !notification.lida && onMarkAsRead(notification.id)}
    >
      {content}
    </Link>
  ) : (
    <div 
      className="group cursor-pointer" 
      onClick={() => !notification.lida && onMarkAsRead(notification.id)}
    >
      {content}
    </div>
  );
}