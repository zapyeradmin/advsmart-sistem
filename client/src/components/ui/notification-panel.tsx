import React from 'react';
import { useLocation } from 'wouter';
import { useNotifications, Notification } from '@/hooks/use-notifications';
import { ScrollArea } from './scroll-area';
import { Button } from './button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import { 
  Check, 
  Bell, 
  Bookmark, 
  Calendar, 
  FileText, 
  User, 
  Briefcase, 
  AlertCircle,
  Clock,
  Ban,
  MessageSquare,
  RefreshCw,
  X,
  Trash2,
  CalendarClock
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';

// Componente para formatar a data no formato há X tempo
const TimeAgo = ({ date }: { date: string }) => {
  return (
    <span className="text-xs text-muted-foreground">
      {formatDistanceToNow(new Date(date), { addSuffix: true, locale: ptBR })}
    </span>
  );
};

// Componente para ícone baseado no tipo da notificação
const NotificationIcon = ({ type, className }: { type: string, className?: string }) => {
  const iconClass = cn("h-5 w-5", className);
  
  switch (type.toLowerCase()) {
    case 'tarefa':
      return <Clock className={iconClass} />;
    case 'alerta':
      return <AlertCircle className={iconClass} />;
    case 'processo':
      return <Briefcase className={iconClass} />;
    case 'documento':
      return <FileText className={iconClass} />;
    case 'lembrete':
      return <Bookmark className={iconClass} />;
    case 'evento':
      return <Calendar className={iconClass} />;
    case 'cliente':
      return <User className={iconClass} />;
    case 'audiencia':
      return <CalendarClock className={iconClass} />;
    case 'mensagem':
      return <MessageSquare className={iconClass} />;
    case 'sistema':
      return <RefreshCw className={iconClass} />;
    default:
      return <Bell className={iconClass} />;
  }
};

// Item de notificação individual
const NotificationItem = ({ notification }: { notification: Notification }) => {
  const { markAsRead, selectNotification } = useNotifications();
  const [_, setLocation] = useLocation();
  
  const handleClick = () => {
    selectNotification(notification);
    
    // Se tiver um URL, navega para ele
    if (notification.url) {
      setLocation(notification.url);
    }
  };
  
  return (
    <div 
      className={cn(
        "flex p-3 border-b border-border hover:bg-accent/10 cursor-pointer transition-colors",
        !notification.lida && "bg-accent/5"
      )}
      onClick={handleClick}
    >
      <div className="mr-3 mt-1">
        <div className={cn(
          "p-2 rounded-full",
          notification.lida ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"
        )}>
          <NotificationIcon type={notification.tipo} />
        </div>
      </div>
      <div className="flex-1">
        <div className="flex justify-between items-start">
          <h4 className="font-medium text-sm">{notification.titulo}</h4>
          <TimeAgo date={notification.criado_em} />
        </div>
        <p className="text-sm text-muted-foreground mt-1">{notification.mensagem}</p>
      </div>
      {!notification.lida && (
        <Button 
          variant="ghost" 
          size="icon" 
          className="ml-2 text-primary h-8 w-8 self-start"
          onClick={(e) => {
            e.stopPropagation();
            markAsRead(notification.id);
          }}
        >
          <Check className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};

// Componente principal de painel de notificações
export function NotificationPanel() {
  const { state, markAllAsRead, clearNotifications } = useNotifications();
  const { notifications, unreadCount } = state;
  
  const unreadNotifications = notifications.filter(n => !n.lida);
  const readNotifications = notifications.filter(n => n.lida);
  
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="font-bold text-lg">Notificações</h2>
          <p className="text-sm text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} não lidas` : 'Todas lidas'}
          </p>
        </div>
        <div className="flex space-x-1">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="text-xs"
          >
            <Check className="h-3.5 w-3.5 mr-1" /> Marcar todas como lidas
          </Button>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={clearNotifications}
            disabled={notifications.length === 0}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue="all" className="flex-1 flex flex-col">
        <TabsList className="mx-4 my-2 grid grid-cols-3">
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="unread">Não lidas</TabsTrigger>
          <TabsTrigger value="read">Lidas</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="flex-1 pt-2">
          <ScrollArea className="h-[calc(100vh-10rem)]">
            {notifications.length > 0 ? (
              <div>
                {notifications.map((notification) => (
                  <NotificationItem key={notification.id} notification={notification} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <Ban className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-medium text-lg">Nenhuma notificação</h3>
                <p className="text-muted-foreground mt-1">
                  Você não tem nenhuma notificação no momento.
                </p>
              </div>
            )}
          </ScrollArea>
        </TabsContent>
        
        <TabsContent value="unread" className="flex-1">
          <ScrollArea className="h-[calc(100vh-10rem)]">
            {unreadNotifications.length > 0 ? (
              <div>
                {unreadNotifications.map((notification) => (
                  <NotificationItem key={notification.id} notification={notification} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <Check className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-medium text-lg">Tudo em dia!</h3>
                <p className="text-muted-foreground mt-1">
                  Você não tem notificações não lidas.
                </p>
              </div>
            )}
          </ScrollArea>
        </TabsContent>
        
        <TabsContent value="read" className="flex-1">
          <ScrollArea className="h-[calc(100vh-10rem)]">
            {readNotifications.length > 0 ? (
              <div>
                {readNotifications.map((notification) => (
                  <NotificationItem key={notification.id} notification={notification} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-medium text-lg">Nenhuma notificação lida</h3>
                <p className="text-muted-foreground mt-1">
                  Você não tem notificações arquivadas.
                </p>
              </div>
            )}
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}