import React from 'react';
import { useNotifications } from '@/hooks/use-notifications';
import { cn } from '@/lib/utils';

interface NotificationCounterProps {
  className?: string;
  maxCount?: number;
}

export function NotificationCounter({ className, maxCount = 9 }: NotificationCounterProps) {
  const { state } = useNotifications();
  const { unreadCount } = state;
  
  if (unreadCount === 0) return null;
  
  return (
    <span 
      className={cn(
        "absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center",
        className
      )}
    >
      {unreadCount > maxCount ? `${maxCount}+` : unreadCount}
    </span>
  );
}

export function NotificationDot({ className }: { className?: string }) {
  const { state } = useNotifications();
  const { unreadCount } = state;
  
  if (unreadCount === 0) return null;
  
  return (
    <span 
      className={cn(
        "absolute h-2.5 w-2.5 rounded-full bg-red-500",
        className || "-top-1 -right-1"
      )}
      aria-hidden="true"
    />
  );
}