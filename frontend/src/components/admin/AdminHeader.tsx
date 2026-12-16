'use client';

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, Sun, Moon, Settings, Store, LogOut } from 'lucide-react';
import { Button } from '../ui/Button';
import { NotificationsMenu } from './NotificationsMenu';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { cn } from '../../lib/utils';

interface AdminHeaderProps {
  onMenuClick: () => void;
  menuButtonRef?: React.RefObject<HTMLButtonElement>;
  sidebarOpen?: boolean;
}

const MENU_ITEM_CLASSES =
  'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-body-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cedro-yellow dark:text-gray-200 dark:hover:bg-gray-800';

export function AdminHeader({ onMenuClick, menuButtonRef, sidebarOpen }: AdminHeaderProps) {
  const { logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuContainerRef = useRef<HTMLDivElement>(null);
  const userMenuButtonRef = useRef<HTMLButtonElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!userMenuOpen) return;

    const firstItem = userMenuRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
    firstItem?.focus();

    const handlePointerDown = (event: MouseEvent) => {
      if (!userMenuContainerRef.current?.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setUserMenuOpen(false);
        userMenuButtonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [userMenuOpen]);

  const handleUserMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      userMenuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number | null = null;

    if (event.key === 'ArrowDown') {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = items.length - 1;
    } else if (event.key === 'Tab') {
      setUserMenuOpen(false);
      return;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      items[nextIndex]?.focus();
    }
  };

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white transition-colors dark:border-gray-800 dark:bg-gray-900">
      <div className="flex h-16 items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        {/* Mobile Menu Button */}
        <Button
          ref={menuButtonRef}
          variant="ghost"
          size="sm"
          onClick={onMenuClick}
          className="px-2 lg:hidden"
          aria-label={sidebarOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={sidebarOpen}
          aria-controls="admin-sidebar"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </Button>

        {/* Title */}
        <div className="min-w-0 flex-1 lg:flex-none">
          <h1 className="truncate whitespace-nowrap text-sm font-semibold text-cedro-black dark:text-white sm:text-body-lg">Painel Administrativo</h1>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          {/* Notifications */}
          <NotificationsMenu />

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-gray-100 px-2.5 text-gray-700 transition-colors hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cedro-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 dark:focus-visible:ring-offset-gray-900"
            role="switch"
            aria-checked={isDark}
            aria-label="Tema escuro"
            title={`Mudar para tema ${isDark ? 'claro' : 'escuro'}`}
          >
            <span
              aria-hidden="true"
              className={`flex h-7 w-12 items-center rounded-full p-0.5 transition-colors motion-reduce:transition-none ${
                isDark ? 'bg-cedro-yellow' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full bg-white text-gray-700 transition-transform motion-reduce:transition-none dark:bg-gray-900 dark:text-gray-100 ${
                  isDark ? 'translate-x-5' : 'translate-x-0'
                }`}
              >
                {isDark ? <Moon className="h-3.5 w-3.5" aria-hidden="true" /> : <Sun className="h-3.5 w-3.5" aria-hidden="true" />}
              </span>
            </span>
            <span className="hidden text-body-sm font-medium sm:inline">{isDark ? 'Escuro' : 'Claro'}</span>
          </button>

          {/* User Menu */}
          <div className="relative" ref={userMenuContainerRef}>
            <Button
              ref={userMenuButtonRef}
              type="button"
              variant="ghost"
              size="sm"
              className="gap-2 px-2 sm:px-4"
              id="user-menu-button"
              aria-label="Menu do usuário"
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
              aria-controls="admin-user-menu"
              onClick={() => setUserMenuOpen((open) => !open)}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                <User className="h-5 w-5 text-cedro-yellow" aria-hidden="true" />
              </div>
              <span className="hidden sm:block font-medium text-gray-700 dark:text-gray-200">Admin</span>
            </Button>

            {userMenuOpen && (
              <div
                ref={userMenuRef}
                id="admin-user-menu"
                role="menu"
                aria-labelledby="user-menu-button"
                onKeyDown={handleUserMenuKeyDown}
                className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg dark:border-gray-700 dark:bg-gray-900"
              >
                <div className="px-3 py-2">
                  <p className="text-body-sm font-semibold text-cedro-black dark:text-gray-100">Administrador</p>
                  <p className="text-caption text-gray-500 dark:text-gray-400">Painel Cedro</p>
                </div>
                <div className="my-1 h-px bg-gray-100 dark:bg-gray-800" role="separator" />
                <Link
                  to="/admin/settings"
                  role="menuitem"
                  onClick={() => setUserMenuOpen(false)}
                  className={MENU_ITEM_CLASSES}
                >
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  Configurações
                </Link>
                <Link
                  to="/"
                  role="menuitem"
                  onClick={() => setUserMenuOpen(false)}
                  className={MENU_ITEM_CLASSES}
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  Ver cardápio
                </Link>
                <div className="my-1 h-px bg-gray-100 dark:bg-gray-800" role="separator" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className={cn(
                    MENU_ITEM_CLASSES,
                    'text-cedro-red hover:bg-cedro-red-bg dark:text-red-400 dark:hover:bg-red-950'
                  )}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sair
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
