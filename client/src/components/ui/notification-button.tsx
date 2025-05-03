import React from 'react';
import { Bell } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from './sheet';
import { Button } from './button';
import { NotificationPanel } from './notification-panel';
import { useNotifications } from '@/hooks/use-notifications';

export function NotificationButton() {
  const { state } = useNotifications();
  
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground hover:text-foreground mr-1"
          aria-label="Notificações"
        >
          <Bell className="h-5 w-5" />
          {state.unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {state.unreadCount > 9 ? '9+' : state.unreadCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="p-0 w-full sm:max-w-md">
        <NotificationPanel />
      </SheetContent>
    </Sheet>
  );
}