import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';
import { apiRequest } from '@/lib/queryClient';

// Tipos de notificação
export type NotificationType = 
  | 'tarefa' 
  | 'processo' 
  | 'comunicacao' 
  | 'financeiro' 
  | 'documento' 
  | 'sistema'
  | 'recomendacao';

// Níveis de prioridade
export type PriorityLevel = 'baixa' | 'media' | 'alta' | 'urgente';

// Interface de notificação
export interface Notification {
  id: string;
  titulo: string;
  mensagem: string;
  tipo: NotificationType;
  prioridade: PriorityLevel;
  lida: boolean;
  link?: string;
  data: Date;
  contexto?: {
    entidadeId?: number;
    entidadeTipo?: string;
    icone?: string;
    acao?: string;
  };
}

// Interface de estado
interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  visibleNotifications: Notification[];
  contextNotifications: Notification[];
  isPolling: boolean;
  lastUpdated: Date | null;
}

// Tipos de ação
type NotificationAction =
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'ADD_NOTIFICATIONS'; payload: Notification[] }
  | { type: 'MARK_AS_READ'; payload: string }
  | { type: 'MARK_ALL_AS_READ' }
  | { type: 'REMOVE_NOTIFICATION'; payload: string }
  | { type: 'UPDATE_CONTEXT_NOTIFICATIONS'; payload: Notification[] }
  | { type: 'START_POLLING' }
  | { type: 'STOP_POLLING' }
  | { type: 'SET_LAST_UPDATED'; payload: Date };

// Estado inicial
const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  visibleNotifications: [],
  contextNotifications: [],
  isPolling: false,
  lastUpdated: null,
};

// Reducer
function notificationReducer(state: NotificationState, action: NotificationAction): NotificationState {
  switch (action.type) {
    case 'ADD_NOTIFICATION':
      const newNotifications = [action.payload, ...state.notifications];
      return {
        ...state,
        notifications: newNotifications,
        unreadCount: newNotifications.filter(n => !n.lida).length,
        visibleNotifications: newNotifications.slice(0, 5)
      };
    case 'ADD_NOTIFICATIONS':
      // Mesclar novas notificações, evitando duplicadas
      const mergedNotifications = [...action.payload, ...state.notifications]
        .filter((notification, index, self) => 
          index === self.findIndex(n => n.id === notification.id)
        )
        .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
      
      return {
        ...state,
        notifications: mergedNotifications,
        unreadCount: mergedNotifications.filter(n => !n.lida).length,
        visibleNotifications: mergedNotifications.slice(0, 5)
      };
    case 'MARK_AS_READ':
      const updatedNotifications = state.notifications.map(notification =>
        notification.id === action.payload
          ? { ...notification, lida: true }
          : notification
      );
      return {
        ...state,
        notifications: updatedNotifications,
        unreadCount: updatedNotifications.filter(n => !n.lida).length,
        visibleNotifications: updatedNotifications.slice(0, 5),
        contextNotifications: state.contextNotifications.map(notification =>
          notification.id === action.payload
            ? { ...notification, lida: true }
            : notification
        )
      };
    case 'MARK_ALL_AS_READ':
      const allReadNotifications = state.notifications.map(notification => ({
        ...notification,
        lida: true
      }));
      return {
        ...state,
        notifications: allReadNotifications,
        unreadCount: 0,
        visibleNotifications: allReadNotifications.slice(0, 5),
        contextNotifications: state.contextNotifications.map(notification => ({
          ...notification,
          lida: true
        }))
      };
    case 'REMOVE_NOTIFICATION':
      const filteredNotifications = state.notifications.filter(
        notification => notification.id !== action.payload
      );
      return {
        ...state,
        notifications: filteredNotifications,
        unreadCount: filteredNotifications.filter(n => !n.lida).length,
        visibleNotifications: filteredNotifications.slice(0, 5),
        contextNotifications: state.contextNotifications.filter(
          notification => notification.id !== action.payload
        )
      };
    case 'UPDATE_CONTEXT_NOTIFICATIONS':
      return {
        ...state,
        contextNotifications: action.payload
      };
    case 'START_POLLING':
      return {
        ...state,
        isPolling: true
      };
    case 'STOP_POLLING':
      return {
        ...state,
        isPolling: false
      };
    case 'SET_LAST_UPDATED':
      return {
        ...state,
        lastUpdated: action.payload
      };
    default:
      return state;
  }
}

// Criar contexto
interface NotificationContextType {
  state: NotificationState;
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  updateContextNotifications: (path: string, entityId?: number) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Provider
interface NotificationProviderProps {
  children: ReactNode;
  pollingInterval?: number;
}

export function NotificationProvider({
  children,
  pollingInterval = 30000 // 30 segundos por padrão
}: NotificationProviderProps) {
  const [state, dispatch] = useReducer(notificationReducer, initialState);
  const { user } = useAuth();
  const [location] = useLocation();

  // Função para adicionar uma notificação
  const addNotification = (notification: Notification) => {
    dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
  };

  // Função para marcar como lida
  const markAsRead = async (id: string) => {
    dispatch({ type: 'MARK_AS_READ', payload: id });
    
    try {
      // Chamada à API para atualizar no backend
      await apiRequest('PUT', `/api/notificacoes/${id}/lida`);
    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error);
    }
  };

  // Função para marcar todas como lidas
  const markAllAsRead = async () => {
    dispatch({ type: 'MARK_ALL_AS_READ' });
    
    try {
      // Chamada à API para atualizar no backend
      await apiRequest('PUT', '/api/notificacoes/marcar-todas-lidas');
    } catch (error) {
      console.error('Erro ao marcar todas notificações como lidas:', error);
    }
  };

  // Função para remover uma notificação
  const removeNotification = async (id: string) => {
    dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
    
    try {
      // Chamada à API para remover no backend
      await apiRequest('DELETE', `/api/notificacoes/${id}`);
    } catch (error) {
      console.error('Erro ao remover notificação:', error);
    }
  };

  // Função para atualizar notificações de contexto
  const updateContextNotifications = (path: string, entityId?: number) => {
    // Filtragem de notificações baseada no contexto atual
    let contextualNotifications: Notification[] = [];
    
    if (path.startsWith('/processos') && entityId) {
      // Mostrar notificações relacionadas a este processo específico
      contextualNotifications = state.notifications.filter(
        n => n.tipo === 'processo' && n.contexto?.entidadeId === entityId
      );
    } else if (path.startsWith('/processos')) {
      // Mostrar notificações gerais de processos
      contextualNotifications = state.notifications.filter(
        n => n.tipo === 'processo'
      ).slice(0, 3);
    } else if (path.startsWith('/comunicacao-interna') && entityId) {
      // Notificações de um canal específico
      contextualNotifications = state.notifications.filter(
        n => n.tipo === 'comunicacao' && n.contexto?.entidadeId === entityId
      );
    } else if (path.startsWith('/comunicacao-interna')) {
      // Notificações gerais de comunicação
      contextualNotifications = state.notifications.filter(
        n => n.tipo === 'comunicacao'
      ).slice(0, 3);
    } else if (path === '/' || path === '/dashboard') {
      // Dashboard financeiro - mostrar notificações financeiras
      contextualNotifications = state.notifications.filter(
        n => n.tipo === 'financeiro'
      ).slice(0, 3);
    } else if (path.startsWith('/documentos')) {
      // Notificações relacionadas a documentos
      contextualNotifications = state.notifications.filter(
        n => n.tipo === 'documento'
      ).slice(0, 3);
    }
    
    dispatch({ 
      type: 'UPDATE_CONTEXT_NOTIFICATIONS', 
      payload: contextualNotifications 
    });
  };

  // Efeito para buscar notificações quando o usuário estiver autenticado
  useEffect(() => {
    if (!user) return;
    
    const fetchNotifications = async () => {
      try {
        const response = await apiRequest('GET', '/api/notificacoes');
        const notificacoes: Notification[] = await response.json();
        
        dispatch({ 
          type: 'ADD_NOTIFICATIONS', 
          payload: notificacoes 
        });
        
        dispatch({ 
          type: 'SET_LAST_UPDATED', 
          payload: new Date() 
        });
      } catch (error) {
        console.error('Erro ao buscar notificações:', error);
      }
    };
    
    // Buscar notificações iniciais
    fetchNotifications();
    
    // Configurar polling
    dispatch({ type: 'START_POLLING' });
    
    const interval = setInterval(() => {
      if (state.isPolling) {
        fetchNotifications();
      }
    }, pollingInterval);
    
    // Limpar intervalo ao desmontar
    return () => {
      clearInterval(interval);
      dispatch({ type: 'STOP_POLLING' });
    };
  }, [user, pollingInterval]);

  // Efeito para atualizar notificações de contexto ao mudar de página
  useEffect(() => {
    if (!user) return;
    
    // Extrair ID da entidade da URL, se disponível
    const matches = location.match(/\/(\w+)\/(\d+)/);
    const entityId = matches ? parseInt(matches[2]) : undefined;
    
    updateContextNotifications(location, entityId);
  }, [location, state.notifications, user]);

  const value = {
    state,
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    updateContextNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

// Hook personalizado para usar o contexto
export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications deve ser usado dentro de um NotificationProvider');
  }
  return context;
}