import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

// Definição dos tipos
export interface Notification {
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
}

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  selectedNotification: Notification | null;
}

type NotificationsAction =
  | { type: 'FETCH_NOTIFICATIONS'; payload: Notification[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SELECT_NOTIFICATION'; payload: Notification }
  | { type: 'MARK_READ'; payload: number }
  | { type: 'MARK_ALL_READ' }
  | { type: 'CLEAR_NOTIFICATIONS' };

interface NotificationsContextType {
  state: NotificationsState;
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
  selectNotification: (notification: Notification) => void;
}

const initialState: NotificationsState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  selectedNotification: null,
};

// Reducer para gerenciar o estado das notificações
function notificationsReducer(state: NotificationsState, action: NotificationsAction): NotificationsState {
  switch (action.type) {
    case 'FETCH_NOTIFICATIONS':
      return {
        ...state,
        notifications: action.payload,
        unreadCount: action.payload.filter(notification => !notification.lida).length,
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SELECT_NOTIFICATION':
      return {
        ...state,
        selectedNotification: action.payload,
      };
    case 'MARK_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification => 
          notification.id === action.payload 
            ? { ...notification, lida: true } 
            : notification
        ),
        unreadCount: state.unreadCount - 1,
      };
    case 'MARK_ALL_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification => ({ ...notification, lida: true })),
        unreadCount: 0,
      };
    case 'CLEAR_NOTIFICATIONS':
      return {
        ...state,
        notifications: [],
        unreadCount: 0,
      };
    default:
      return state;
  }
}

// Criar o contexto para as notificações
const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

// Provider que disponibiliza o contexto de notificações
export function NotificationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(notificationsReducer, initialState);
  const { toast } = useToast();
  const { user } = useAuth();

  // Query para buscar as notificações
  const { isLoading } = useQuery<Notification[]>({
    queryKey: ['/api/notificacoes'],
    enabled: !!user, // Só executa a query se o usuário estiver autenticado
    queryFn: async () => {
      try {
        const response = await fetch('/api/notificacoes');
        if (!response.ok) {
          throw new Error('Falha ao buscar notificações');
        }
        const responseData = await response.json();
        // Verificar o formato da resposta e processar adequadamente
        console.log('Dados recebidos da API:', responseData);
        
        // Garantir que a carga seja um array
        let notificacoes = [];
        
        if (Array.isArray(responseData)) {
          notificacoes = responseData;
        } else if (responseData && typeof responseData === 'object') {
          // Verifica se temos .rows (formato PostgreSQL)
          if (responseData.rows && Array.isArray(responseData.rows)) {
            notificacoes = responseData.rows;
          } else if (Object.keys(responseData).length > 0) {
            // Se não tem .rows, mas tem outros campos, tenta extrair notificações
            try {
              // Em último caso, tente valores do objeto
              const possibleArrays = Object.values(responseData).filter(val => Array.isArray(val));
              if (possibleArrays.length > 0) {
                // Usa o primeiro array encontrado
                notificacoes = possibleArrays[0];
              }
            } catch (e) {
              console.error("Erro ao processar dados de notificações:", e);
            }
          }
        }
          
        dispatch({ type: 'FETCH_NOTIFICATIONS', payload: notificacoes });
        return notificacoes;
      } catch (error) {
        console.error('Erro ao buscar notificações:', error);
        toast({
          title: 'Erro',
          description: 'Não foi possível carregar as notificações',
          variant: 'destructive',
        });
        return [];
      }
    },
    refetchInterval: 30000, // Atualiza a cada 30 segundos
  });

  // Mutation para marcar notificação como lida
  const markAsReadMutation = useMutation({
    mutationFn: (notificationId: number) => 
      fetch(`/api/notificacoes/${notificationId}/marcar-lida`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }).then(res => {
        if (!res.ok) throw new Error('Erro ao marcar notificação como lida');
        return res.json();
      }),
    onSuccess: (_, notificationId) => {
      dispatch({ type: 'MARK_READ', payload: notificationId });
      queryClient.invalidateQueries({ queryKey: ['/api/notificacoes'] });
    },
    onError: (error) => {
      console.error('Erro ao marcar notificação como lida:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível marcar a notificação como lida',
        variant: 'destructive',
      });
    },
  });

  // Mutation para marcar todas as notificações como lidas
  const markAllAsReadMutation = useMutation({
    mutationFn: () => 
      fetch('/api/notificacoes/marcar-todas-lidas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }).then(res => {
        if (!res.ok) throw new Error('Erro ao marcar todas notificações como lidas');
        return res.json();
      }),
    onSuccess: () => {
      dispatch({ type: 'MARK_ALL_READ' });
      queryClient.invalidateQueries({ queryKey: ['/api/notificacoes'] });
    },
    onError: (error) => {
      console.error('Erro ao marcar todas notificações como lidas:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível marcar todas as notificações como lidas',
        variant: 'destructive',
      });
    },
  });

  // Mutation para limpar todas as notificações
  const clearNotificationsMutation = useMutation({
    mutationFn: () => 
      fetch('/api/notificacoes/limpar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }).then(res => {
        if (!res.ok) throw new Error('Erro ao limpar notificações');
        return res.json();
      }),
    onSuccess: () => {
      dispatch({ type: 'CLEAR_NOTIFICATIONS' });
      queryClient.invalidateQueries({ queryKey: ['/api/notificacoes'] });
    },
    onError: (error) => {
      console.error('Erro ao limpar notificações:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível limpar as notificações',
        variant: 'destructive',
      });
    },
  });

  // Atualiza o estado de loading
  useEffect(() => {
    dispatch({ type: 'SET_LOADING', payload: isLoading });
  }, [isLoading]);

  // Funções de ação para manipular as notificações
  const markAsRead = (id: number) => {
    markAsReadMutation.mutate(id);
  };

  const markAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const clearNotifications = () => {
    clearNotificationsMutation.mutate();
  };

  const selectNotification = (notification: Notification) => {
    dispatch({ type: 'SELECT_NOTIFICATION', payload: notification });
    if (!notification.lida) {
      markAsRead(notification.id);
    }
  };

  // Contexto que será fornecido pelo Provider
  const value = {
    state,
    markAsRead,
    markAllAsRead,
    clearNotifications,
    selectNotification,
  };

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

// Hook para usar o contexto de notificações
export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (context === undefined) {
    throw new Error('useNotifications deve ser usado dentro de um NotificationProvider');
  }
  return context;
}