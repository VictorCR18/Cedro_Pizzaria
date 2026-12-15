'use client';

import { Bell, User, Sun } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../hooks/useAuth';

interface AdminHeaderProps {
  onMenuClick: () => void;
  menuButtonRef?: React.RefObject<HTMLButtonElement>;
  sidebarOpen?: boolean;
}

export function AdminHeader({ onMenuClick, menuButtonRef, sidebarOpen }: AdminHeaderProps) {
  useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100">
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
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </Button>

        {/* Title */}
        <div className="min-w-0 flex-1 lg:flex-none">
          <h1 className="truncate whitespace-nowrap text-sm font-semibold text-kaleo-black sm:text-body-lg">Painel Administrativo</h1>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          {/* Notifications */}
          <Button variant="ghost" size="sm" className="relative px-2 sm:px-4" aria-label="Notificações">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-kaleo-red text-white text-[10px] font-bold flex items-center justify-center">
              3
            </span>
          </Button>

          {/* Theme Toggle */}
          <Button variant="ghost" size="sm" className="px-2 sm:px-4" aria-label="Alternar tema">
            <Sun className="h-5 w-5" />
          </Button>

          {/* User Menu */}
          <div className="relative">
            <Button variant="ghost" size="sm" className="gap-2 px-2 sm:px-4" id="user-menu-button" aria-expanded="false" aria-haspopup="true">
              <div className="w-8 h-8 rounded-full bg-kaleo-yellow/10 flex items-center justify-center">
                <User className="h-5 w-5 text-kaleo-yellow" />
              </div>
              <span className="hidden sm:block font-medium text-gray-700">Admin</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}