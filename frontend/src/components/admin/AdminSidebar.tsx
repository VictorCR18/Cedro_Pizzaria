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
    <aside className="flex h-dvh w-64 flex-col border-r border-gray-100 bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center justify-center px-4 border-b border-gray-100">
        <Link to="/admin" onClick={onNavigate} className="flex items-center gap-2" aria-label="Kaleo Admin - Início">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-kaleo-yellow">
            <svg className="h-6 w-6 text-kaleo-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="font-display font-bold text-display-sm text-kaleo-black">Kaleo Admin</span>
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
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-body font-medium transition-all duration-200',
                isActive
                  ? 'bg-kaleo-yellow text-kaleo-black shadow-soft'
                  : 'text-gray-600 hover:text-kaleo-black hover:bg-gray-50'
              )}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Quick Actions */}
      <div className="p-4 border-t border-gray-100">
        <h3 className="text-caption font-semibold text-gray-500 uppercase tracking-wider mb-3">Tipos de Produto</h3>
        <div className="grid grid-cols-2 gap-2">
          <Link
            to={getProductTypeHref('PIZZA')}
            onClick={onNavigate}
            className={cn(
              'flex flex-col items-center gap-1.5 p-3 rounded-xl text-body-sm font-medium transition-colors',
              selectedProductType === 'PIZZA' ? 'bg-kaleo-yellow text-kaleo-black' : 'text-gray-600 hover:bg-gray-50'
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
              selectedProductType === 'GALETO' ? 'bg-kaleo-yellow text-kaleo-black' : 'text-gray-600 hover:bg-gray-50'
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
              selectedProductType === 'SORVETE' ? 'bg-kaleo-yellow text-kaleo-black' : 'text-gray-600 hover:bg-gray-50'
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
              selectedProductType === 'BEBIDA' ? 'bg-kaleo-yellow text-kaleo-black' : 'text-gray-600 hover:bg-gray-50'
            )}
          >
            <Coffee className="h-5 w-5" />
            Bebidas
          </Link>
        </div>
      </div>

      {/* Logout */}
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={() => {
            onNavigate?.();
            logout();
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-body font-medium text-gray-600 hover:text-kaleo-red hover:bg-kaleo-red-bg transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Sair
        </button>
      </div>
    </aside>
  );
}