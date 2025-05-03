import React, { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Bell, 
  Check, 
  X, 
  MessageSquare, 
  FileClock, 
  AlertTriangle, 
  FileText, 
  DollarSign, 
  BellRing,
  LightbulbIcon,
  InfoIcon
} from 'lucide-react';
import { Button } from './button';
import { Card } from './card';
import { useNotifications, Notification, NotificationType } from '@/hooks/use-notifications';
import { toast } from '@/hooks/use-toast';

interface NotificationBubbleProps {
  notification: Notification;
  onClose?: () => void;
  size?: 'sm' | 'md' | 'lg';
  position?: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left' | 'center';
  showActions?: boolean;
  className?: string;
}

export function NotificationBubble({
  notification,
  onClose,
  size = 'md',
  position = 'top-right',
  showActions = true,
  className,
}: NotificationBubbleProps) {
  const { markAsRead, removeNotification } = useNotifications();
  const [isVisible, setIsVisible] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  
  // Determinar o ícone com base no tipo de notificação
  const getIcon = (tipo: NotificationType) => {
    switch (tipo) {
      case 'tarefa':
        return <FileClock className="h-5 w-5 text-blue-500" />;
      case 'processo':
        return <FileText className="h-5 w-5 text-violet-500" />;
      case 'comunicacao':
        return <MessageSquare className="h-5 w-5 text-green-500" />;
      case 'financeiro':
        return <DollarSign className="h-5 w-5 text-yellow-500" />;
      case 'documento':
        return <FileText className="h-5 w-5 text-orange-500" />;
      case 'sistema':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'recomendacao':
        return <LightbulbIcon className="h-5 w-5 text-cyan-500" />;
      default:
        return <InfoIcon className="h-5 w-5 text-gray-500" />;
    }
  };
  
  // Determinar a classe de posição
  const getPositionClass = () => {
    switch (position) {
      case 'top-right':
        return 'top-4 right-4';
      case 'bottom-right':
        return 'bottom-4 right-4';
      case 'top-left':
        return 'top-4 left-4';
      case 'bottom-left':
        return 'bottom-4 left-4';
      case 'center':
        return 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2';
      default:
        return 'top-4 right-4';
    }
  };

  // Determinar as classes de tamanho
  const getSizeClass = () => {
    switch (size) {
      case 'sm':
        return 'max-w-[280px]';
      case 'md':
        return 'max-w-[350px]';
      case 'lg':
        return 'max-w-[450px]';
      default:
        return 'max-w-[350px]';
    }
  };

  // Determinar a classe de prioridade
  const getPriorityClass = () => {
    switch (notification.prioridade) {
      case 'baixa':
        return 'border-l-4 border-l-blue-400';
      case 'media':
        return 'border-l-4 border-l-yellow-400';
      case 'alta':
        return 'border-l-4 border-l-orange-500';
      case 'urgente':
        return 'border-l-4 border-l-red-500 bg-red-50 dark:bg-red-950/20';
      default:
        return '';
    }
  };

  // Marcar como lida
  const handleMarkAsRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    markAsRead(notification.id);
    toast({
      title: "Notificação marcada como lida",
      variant: "default",
    });
  };

  // Remover notificação
  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsVisible(false);
    setTimeout(() => {
      removeNotification(notification.id);
      if (onClose) onClose();
    }, 300);
  };

  // Efeito para auto-esconder após um período
  useEffect(() => {
    if (!isHovered && !notification.lida) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => {
          if (onClose) onClose();
        }, 300);
      }, 10000); // 10 segundos

      return () => clearTimeout(timer);
    }
  }, [isHovered, notification.lida, onClose]);

  // Wrapper de clique para navegação
  const handleClick = () => {
    if (!notification.lida) {
      markAsRead(notification.id);
    }
  };

  // Formatação da data relativa
  const formattedDate = formatDistanceToNow(new Date(notification.data), {
    addSuffix: true,
    locale: ptBR
  });

  const cardContent = (
    <Card 
      className={cn(
        "shadow-lg relative transition-all duration-300 ease-in-out",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
        !notification.lida ? "bg-background" : "bg-muted/40",
        getPriorityClass(),
        getSizeClass(),
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5">
            {getIcon(notification.tipo)}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-sm line-clamp-1">{notification.titulo}</h3>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{notification.mensagem}</p>
            <p className="text-xs text-muted-foreground mt-1">{formattedDate}</p>
          </div>
          
          {showActions && (
            <div className="flex gap-1">
              {!notification.lida && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={handleMarkAsRead}
                  aria-label="Marcar como lida"
                >
                  <Check className="h-4 w-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={handleRemove}
                aria-label="Fechar"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
        
        {notification.contexto?.acao && (
          <div className="mt-3">
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full text-xs"
            >
              {notification.contexto.acao}
            </Button>
          </div>
        )}
      </div>
    </Card>
  );

  return notification.link ? (
    <Link href={notification.link} onClick={handleClick}>
      {cardContent}
    </Link>
  ) : (
    <div onClick={handleClick}>
      {cardContent}
    </div>
  );
}

// Componente para mostrar múltiplas notificações contextuais
export function ContextNotifications() {
  const { state } = useNotifications();
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  // Filtrar notificações não dispensadas
  const visibleNotifications = state.contextNotifications.filter(
    n => !dismissedIds.has(n.id)
  );

  const handleDismiss = (id: string) => {
    setDismissedIds(prev => new Set([...prev, id]));
  };

  if (visibleNotifications.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 flex flex-col gap-3 z-50 max-w-md">
      {visibleNotifications.map((notification) => (
        <NotificationBubble
          key={notification.id}
          notification={notification}
          onClose={() => handleDismiss(notification.id)}
          position="bottom-right"
        />
      ))}
    </div>
  );
}

// Componente de contador de notificações
export function NotificationCounter() {
  const { state } = useNotifications();
  
  if (state.unreadCount === 0) return null;
  
  return (
    <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
      {state.unreadCount > 9 ? '9+' : state.unreadCount}
    </div>
  );
}