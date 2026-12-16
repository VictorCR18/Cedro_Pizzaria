'use client';

import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Package, Tags, LogOut, Pizza, Drumstick, IceCream, Coffee } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../hooks/useAuth';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Pedidos', icon: ShoppingBag },
  { href: '/admin/products', label: 'Produtos', icon: Package },
  { href: '/admin/categories', label: 'Categorias', icon: Tags },
] as const;

interface AdminSidebarProps {
  onNavigate?: () => void;
}

export function AdminSidebar({ onNavigate }: AdminSidebarProps) {
  const location = useLocation();
  const { logout } = useAuth();
  const selectedProductType = location.pathname === '/admin/products'
    ? new URLSearchParams(location.search).get('type')
    : null;

  const getProductTypeHref = (type: string) => {
    const searchParams = new URLSearchParams(
      location.pathname === '/admin/products' ? location.search : ''
    );
    if (selectedProductType === type) {
      searchParams.delete('type');
    } else {
      searchParams.set('type', type);
    }

    const query = searchParams.toString();
    return query ? `/admin/products?${query}` : '/admin/products';
  };

  return (
    <aside className="flex h-dvh w-64 flex-col border-r border-gray-200 bg-white transition-colors dark:border-gray-800 dark:bg-gray-900">
      {/* Logo */}
      <div className="flex h-16 items-center justify-center border-b border-gray-200 px-4 dark:border-gray-800">
        <Link to="/admin" onClick={onNavigate} className="flex items-center gap-2" aria-label="Cedro Admin - Início">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cedro-yellow">
            <svg className="h-6 w-6 text-cedro-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="font-display font-bold text-display-sm text-cedro-black dark:text-gray-100">Cedro Admin</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Navegação admin">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-body font-medium transition-colors',
                isActive
                  ? 'bg-cedro-yellow text-cedro-black'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-cedro-black dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white'
              )}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Quick Actions */}
      <div className="border-t border-gray-200 p-4 dark:border-gray-800">
        <h3 className="mb-3 text-caption font-semibold text-gray-500 dark:text-gray-400">Tipos de Produto</h3>
        <div className="grid grid-cols-2 gap-2">
          <Link
            to={getProductTypeHref('PIZZA')}
            onClick={onNavigate}
            className={cn(
              'flex flex-col items-center gap-1.5 p-3 rounded-xl text-body-sm font-medium transition-colors',
              selectedProductType === 'PIZZA' ? 'bg-cedro-yellow text-cedro-black' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            )}
          >
            <Pizza className="h-5 w-5" />
            Pizzas
          </Link>
          <Link
            to={getProductTypeHref('GALETO')}
            onClick={onNavigate}
            className={cn(
              'flex flex-col items-center gap-1.5 p-3 rounded-xl text-body-sm font-medium transition-colors',
              selectedProductType === 'GALETO' ? 'bg-cedro-yellow text-cedro-black' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            )}
          >
            <Drumstick className="h-5 w-5" />
            Galeto
          </Link>
          <Link
            to={getProductTypeHref('SORVETE')}
            onClick={onNavigate}
            className={cn(
              'flex flex-col items-center gap-1.5 p-3 rounded-xl text-body-sm font-medium transition-colors',
              selectedProductType === 'SORVETE' ? 'bg-cedro-yellow text-cedro-black' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            )}
          >
            <IceCream className="h-5 w-5" />
            Sorvetes
          </Link>
          <Link
            to={getProductTypeHref('BEBIDA')}
            onClick={onNavigate}
            className={cn(
              'flex flex-col items-center gap-1.5 p-3 rounded-xl text-body-sm font-medium transition-colors',
              selectedProductType === 'BEBIDA' ? 'bg-cedro-yellow text-cedro-black' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            )}
          >
            <Coffee className="h-5 w-5" />
            Bebidas
          </Link>
        </div>
      </div>

      {/* Logout */}
      <div className="border-t border-gray-200 p-4 dark:border-gray-800">
        <button
          onClick={() => {
            onNavigate?.();
            logout();
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-body font-medium text-gray-600 transition-colors hover:bg-cedro-red-bg hover:text-cedro-red dark:text-gray-300 dark:hover:bg-red-950 dark:hover:text-red-300"
        >
          <LogOut className="h-5 w-5" />
          Sair
        </button>
      </div>
    </aside>
  );
}