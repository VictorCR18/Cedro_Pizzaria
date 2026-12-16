'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Truck, ShieldCheck, CreditCard, CheckCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Container } from '../components/layout/Container';
import { CheckoutForm } from '../components/checkout/CheckoutForm';
import { CartDrawer } from '../components/cart/CartDrawer';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../lib/utils';
import { cn } from '../lib/utils';

export function Checkout() {
  const navigate = useNavigate();
  const justPlacedOrder = useRef(false);
  const { items, getSubtotal, getTotal, /* deliveryFee, // Comentado: taxa de entrega desativada */ closeCart } = useCart();
  const subtotal = getSubtotal();
  const total = getTotal();
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  // Redireciona se carrinho vazio
  useEffect(() => {
    if (items.length === 0 && !justPlacedOrder.current) {
      navigate('/');
    }
  }, [items.length, navigate]);

  // Fecha carrinho ao entrar no checkout
  useEffect(() => {
    closeCart();
  }, [closeCart]);

  if (items.length === 0) {
    return null; // Será redirecionado
  }

  const handleSuccess = (orderId: string) => {
    justPlacedOrder.current = true;
    navigate(`/pedido/${orderId}`, { replace: true });
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-16 pb-20">
        {/* Progress Header */}
        <div className="container-main px-4 py-6 border-b border-gray-100 sticky top-16 bg-white z-40">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-cedro-black transition-colors"
              aria-label="Voltar ao cardápio"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>

            <div className="flex-1 flex items-center justify-center gap-4">
              <StepIndicator step={1} label="Carrinho" completed />
              <StepConnector completed />
              <StepIndicator step={2} label="Checkout" active />
              <StepConnector />
              <StepIndicator step={3} label="WhatsApp" />
            </div>

            <div className="w-10" />
          </div>
        </div>

        <Container className="py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Formulário */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-2"
            >
              <CheckoutForm onSuccess={handleSuccess} />
            </motion.div>

            {/* Resumo lateral */}
            <motion.aside
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-1"
            >
              <div className="sticky top-28 space-y-6">
                {/* Card resumo */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6 space-y-4">
                  <h2 className="font-semibold text-body-lg text-cedro-black flex items-center gap-2">
                    <Truck className="h-5 w-5 text-cedro-yellow" aria-hidden="true" />
                    Seu pedido
                  </h2>

                  <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                    {items.map((item) => (
                      <div key={item.product.id} className="flex items-start justify-between gap-3 py-2 border-b border-gray-100 last:border-0">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-body-sm text-cedro-black truncate">
                            {item.quantity}x {item.product.name}
                          </p>
                          {item.observation && (
                            <p className="text-caption text-gray-500 truncate">{item.observation}</p>
                          )}
                        </div>
                        <span className="font-semibold text-body-sm text-cedro-black shrink-0">
                          {formatCurrency(item.product.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-gray-100">
                    <div className="flex justify-between text-body-sm text-gray-600">
                      <span>Subtotal ({itemCount} itens)</span>
                      <span className="font-medium text-cedro-black">{formatCurrency(subtotal)}</span>
                    </div>
                    {/* 
                    <div className="flex justify-between text-body-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Truck className="h-4 w-4 text-cedro-yellow" aria-hidden="true" />
                        Entrega
                      </span>
                      <span className="font-medium">
                        {subtotal >= 50 ? (
                          <span className="text-cedro-yellow flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Grátis
                          </span>
                        ) : (
                          formatCurrency(deliveryFee)
                        )}
                      </span>
                    </div>
                    */}
                    <div className="flex justify-between pt-2 border-t border-gray-100">
                      <span className="font-bold text-body-lg text-cedro-black">Total</span>
                      <span className="font-bold text-display-sm text-cedro-yellow">{formatCurrency(total)}</span>
                    </div>
                  </div>
                </div>

                {/* Benefícios */}
                <div className="bg-cedro-yellow/5 rounded-2xl p-6 space-y-3">
                  <h3 className="font-semibold text-body text-cedro-black">Por que pedir na Cedro?</h3>
                  <ul className="space-y-2" role="list">
                    <BenefitItem icon={<ShieldCheck />} text="Ingredientes frescos e selecionados" />
                    <BenefitItem icon={<Truck />} text="Entrega rápida em até 45 min" />
                    <BenefitItem icon={<CreditCard />} text="Pagamento seguro (Pix, Cartão, Dinheiro)" />
                    <BenefitItem icon={<CheckCircle />} text="Troca grátis se não gostar" />
                  </ul>
                </div>

                {/* Contato rápido */}
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="font-semibold text-body text-cedro-black mb-3">Precisa de ajuda?</h3>
                  <a
                    href="https://wa.me/5585999458074"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full justify-center gap-2"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.247-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a19.79 19.79 0 0 1-4.803-.932c-.255-.156-.541-.455-.677-.747l-.786-1.678c-.33-.705-.157-1.48.44-1.88.542-.356 1.239-.67 1.685-.747.485-.084 1.044-.061 1.491.1.31.111.632.337.85.67l-.273 1.023c-.12.448-.49.848-.96.967-.646.159-1.635.315-2.41.315-.67 0-1.44-.13-1.957-.372z" />
                    </svg>
                    Falar no WhatsApp
                  </a>
                </div>
              </div>
            </motion.aside>
          </div>
        </Container>
      </main>

      <Footer />

      <CartDrawer />
    </div>
  );
}

/* ---------- Componentes auxiliares ---------- */

function StepIndicator({ step, label, active, completed }: { step: number; label: string; active?: boolean; completed?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={cn(
        'w-10 h-10 rounded-full flex items-center justify-center text-body-sm font-bold transition-all',
        completed ? 'bg-cedro-yellow text-cedro-black' :
        active ? 'bg-cedro-yellow text-cedro-black shadow-glow-yellow' :
        'bg-gray-100 text-gray-400'
      )}>
        {completed ? (
          <CheckCircle className="h-5 w-5" aria-hidden="true" />
        ) : (
          step
        )}
      </div>
      <span className={cn(
        'text-caption font-medium hidden sm:block',
        completed || active ? 'text-cedro-black' : 'text-gray-500'
      )}>
        {label}
      </span>
    </div>
  );
}

function StepConnector({ completed }: { completed?: boolean }) {
  return (
    <div className={cn(
      'hidden sm:block w-16 h-0.5 rounded',
      completed ? 'bg-cedro-yellow' : 'bg-gray-200'
    )} />
  );
}

function BenefitItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <li className="flex items-start gap-3 text-body-sm text-gray-600">
      <span className="flex-shrink-0 text-cedro-yellow mt-0.5">{icon}</span>
      <span>{text}</span>
    </li>
  );
}