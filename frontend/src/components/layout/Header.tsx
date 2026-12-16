import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Menu, X, Package } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { getOrderIds, HISTORY_UPDATED_EVENT } from '../../lib/orderHistory';
import { Button } from '../ui/Button';
import { Logo } from './Logo';

const LINKS = [
  { href: '/#cardapio', label: 'Cardápio' },
  { href: '/#sobre', label: 'Sobre' },
  { href: '/#contato', label: 'Contato' },
];

export function Header() {
  const location = useLocation();
  const { isOpen, toggleCart, getItemCount, getFormattedTotal } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const itemCount = getItemCount();
  const total = getFormattedTotal();
  const isHome = location.pathname === '/';
  const [orderCount, setOrderCount] = useState(() => getOrderIds().length);

  useEffect(() => {
    const updateOrderCount = () => setOrderCount(getOrderIds().length);
    window.addEventListener(HISTORY_UPDATED_EVENT, updateOrderCount);
    return () => window.removeEventListener(HISTORY_UPDATED_EVENT, updateOrderCount);
  }, []);

  return (
    <header className="fixed left-0 right-0 top-0 z-50 bg-cedro-black text-white">
      <nav className="container-main" aria-label="Navegação principal">
        <div className="flex h-16 items-center justify-between gap-4">
          <Logo />

          <ul className="hidden items-center gap-6 md:flex lg:gap-8">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="text-body font-medium text-white transition-colors hover:text-cedro-yellow">
                  {link.label}
                </a>
              </li>
            ))}
            {orderCount > 0 && (
              <li>
                <Link
                  to="/meus-pedidos"
                  className="inline-flex items-center gap-1.5 text-body font-medium text-cedro-yellow transition-colors hover:text-cedro-yellow-hover"
                >
                  <Package className="h-4 w-4" aria-hidden="true" />
                  Meus pedidos
                </Link>
              </li>
            )}
          </ul>

          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="md"
              onClick={toggleCart}
              className="relative shrink-0"
              aria-label={isOpen ? 'Fechar carrinho' : 'Abrir carrinho'}
              aria-expanded={isOpen}
            >
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              <span className="hidden sm:inline">Carrinho</span>
              <AnimatePresence>
                {itemCount > 0 && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-cedro-red px-1 text-caption font-bold text-white"
                  >
                    {itemCount > 99 ? '99+' : itemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>

            <button
              type="button"
              className="min-h-11 min-w-11 rounded-none p-2.5 text-white hover:bg-white/10 md:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.ul
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-cedro-black px-4 pb-4 md:hidden"
          >
            {LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block py-3 text-body-lg font-medium text-white"
                >
                  {link.label}
                </a>
              </li>
            ))}
            {orderCount > 0 && (
              <li>
                <Link
                  to="/meus-pedidos"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 py-3 text-body-lg font-medium text-cedro-yellow"
                >
                  <Package className="h-5 w-5" aria-hidden="true" />
                  Meus pedidos
                </Link>
              </li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && !isHome && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-cedro-black-light px-4 py-2 md:hidden"
          >
            <div className="flex items-center justify-between text-body-sm">
              <span className="font-medium">
                {itemCount} {itemCount === 1 ? 'item' : 'itens'}
              </span>
              <span className="font-semibold">{total}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
