'use client';

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAdminNotifications } from '../../hooks/useAdminNotifications';
import { cn, formatRelativeTime } from '../../lib/utils';

export function NotificationsMenu() {
  const location = useLocation();
  const {
    notifications,
    unreadCount,
    isLoading,
    isError,
    markAsRead,
    markAllAsRead,
  } = useAdminNotifications();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;

    panelRef.current?.focus();

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const buttonLabel =
    unreadCount > 0
      ? `Notificações, ${unreadCount} não lida${unreadCount === 1 ? '' : 's'}`
      : 'Notificações';

  return (
    <div className="relative" ref={containerRef}>
      <Button
        ref={buttonRef}
        type="button"
        variant="ghost"
        size="sm"
        className="relative px-2 sm:px-4"
        aria-label={buttonLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="admin-notifications-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-cedro-red px-1 text-[10px] font-bold leading-none text-white"
            aria-hidden="true"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <div
          ref={panelRef}
          id="admin-notifications-panel"
          role="dialog"
          aria-label="Notificações"
          tabIndex={-1}
          className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-gray-200 bg-white shadow-lg focus-visible:outline-none dark:border-gray-700 dark:bg-gray-900"
        >
          <div className="flex items-center justify-between gap-2 border-b border-gray-100 px-4 py-3 dark:border-gray-800">
            <h2 className="text-body-sm font-semibold text-cedro-black dark:text-gray-100">
              Notificações
            </h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="rounded-md px-2 py-1 text-caption font-medium text-cedro-yellow-hover transition-colors hover:bg-cedro-yellow/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cedro-yellow dark:text-cedro-yellow dark:hover:bg-gray-800"
              >
                Marcar todas como lidas
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto overscroll-contain p-1.5">
            {isLoading ? (
              <p className="px-3 py-6 text-center text-body-sm text-gray-500 dark:text-gray-400">
                Carregando…
              </p>
            ) : isError ? (
              <p
                role="alert"
                className="px-3 py-6 text-center text-body-sm text-gray-500 dark:text-gray-400"
              >
                Não foi possível carregar as notificações.
              </p>
            ) : notifications.length === 0 ? (
              <div className="px-3 py-8 text-center">
                <Bell className="mx-auto h-6 w-6 text-gray-300 dark:text-gray-600" aria-hidden="true" />
                <p className="mt-2 text-body-sm font-medium text-gray-600 dark:text-gray-300">
                  Nenhuma notificação
                </p>
                <p className="mt-1 text-caption text-gray-500 dark:text-gray-400">
                  Novos pedidos vão aparecer aqui.
                </p>
              </div>
            ) : (
              <ul className="space-y-0.5" role="list">
                {notifications.map((notification) => (
                  <li key={notification.id}>
                    <Link
                      to="/admin/orders"
                      onClick={() => {
                        markAsRead(notification.id);
                        setOpen(false);
                      }}
                      className={cn(
                        'flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cedro-yellow dark:hover:bg-gray-800',
                        !notification.read && 'bg-cedro-yellow/5 dark:bg-cedro-yellow/10'
                      )}
                    >
                      <span
                        className={cn(
                          'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                          notification.read ? 'bg-transparent' : 'bg-cedro-red'
                        )}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        {!notification.read && <span className="sr-only">Não lida. </span>}
                        <span className="flex items-baseline justify-between gap-2">
                          <span
                            className={cn(
                              'truncate text-body-sm text-cedro-black dark:text-gray-100',
                              notification.read ? 'font-medium' : 'font-semibold'
                            )}
                          >
                            {notification.title}
                          </span>
                          <span className="shrink-0 text-caption text-gray-500 dark:text-gray-400">
                            {formatRelativeTime(notification.createdAt)}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-caption text-gray-500 dark:text-gray-400">
                          {notification.description}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
