'use client';

import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Package, Tags, BarChart2, LogOut, Pizza, IceCream, Coffee } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../hooks/useAuth';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Pedidos', icon: ShoppingBag },
  { href: '/admin/products', label: 'Produtos', icon: Package },
  { href: '/admin/categories', label: 'Categorias', icon: Tags },
  { href: '/admin/analytics', label: 'Análises', icon: BarChart2 },
] as const;

export function AdminSidebar() {
  const location = useLocation();
  const { logout } = useAuth();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-100 z-40 flex flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center justify-center px-4 border-b border-gray-100">
        <Link to="/admin" className="flex items-center gap-2" aria-label="Kaleo Admin - Início">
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
        <div className="grid gap-2 sm:grid-cols-3">
          <Link
            to="/admin/products?type=PIZZA"
            className={cn(
              'flex flex-col items-center gap-1.5 p-3 rounded-xl text-body-sm font-medium transition-colors',
              location.search.includes('PIZZA') ? 'bg-kaleo-yellow text-kaleo-black' : 'text-gray-600 hover:bg-gray-50'
            )}
          >
            <Pizza className="h-5 w-5" />
            Pizzas
          </Link>
          <Link
            to="/admin/products?type=SORVETE"
            className={cn(
              'flex flex-col items-center gap-1.5 p-3 rounded-xl text-body-sm font-medium transition-colors',
              location.search.includes('SORVETE') ? 'bg-kaleo-yellow text-kaleo-black' : 'text-gray-600 hover:bg-gray-50'
            )}
          >
            <IceCream className="h-5 w-5" />
            Sorvetes
          </Link>
          <Link
            to="/admin/products?type=BEBIDA"
            className={cn(
              'flex flex-col items-center gap-1.5 p-3 rounded-xl text-body-sm font-medium transition-colors',
              location.search.includes('BEBIDA') ? 'bg-kaleo-yellow text-kaleo-black' : 'text-gray-600 hover:bg-gray-50'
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
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-body font-medium text-gray-600 hover:text-kaleo-red hover:bg-kaleo-red-bg transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Sair
        </button>
      </div>
    </aside>
  );
}