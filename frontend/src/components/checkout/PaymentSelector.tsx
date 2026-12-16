'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { RadioGroup, RadioGroupItem } from '@radix-ui/react-radio-group';
import { Smartphone, CreditCard, Banknote } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { PaymentMethod } from '../../types';

interface PaymentSelectorProps {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
  disabled?: boolean;
}

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; icon: React.ComponentType<{ className?: string }>; description: string }[] = [
  {
    value: 'PIX',
    label: 'Pix',
    icon: Smartphone,
    description: 'Pague com QR Code ou chave Pix',
  },
  {
    value: 'CARTAO_ENTREGA',
    label: 'Cartão na entrega',
    icon: CreditCard,
    description: 'Débito ou crédito na hora da entrega',
  },
  {
    value: 'DINHEIRO',
    label: 'Dinheiro',
    icon: Banknote,
    description: 'Pague em espécie ao receber',
  },
];

export function PaymentSelector({ value, onChange, disabled }: PaymentSelectorProps) {
  return (
    <fieldset className="space-y-3" disabled={disabled}>
      <legend className="label">Forma de pagamento</legend>
      <RadioGroup value={value} onValueChange={onChange} disabled={disabled}>
        <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Formas de pagamento">
          {PAYMENT_OPTIONS.map((option) => (
            <motion.label
              key={option.value}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                'relative group cursor-pointer',
                disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              <RadioGroupItem
                value={option.value}
                className="peer sr-only"
                disabled={disabled}
              />
              <div className={cn(
                'relative flex flex-col items-center p-4 rounded-none border-2 transition-colors duration-200',
                'peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-cedro-yellow peer-focus-visible:ring-offset-2',
                value === option.value
                  ? 'border-cedro-yellow bg-cedro-yellow/5 shadow-soft'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
              )}>
                <div className={cn(
                  'w-12 h-12 rounded-none flex items-center justify-center mb-3 transition-colors',
                  value === option.value
                    ? 'bg-cedro-yellow text-cedro-black'
                    : 'bg-gray-100 text-gray-600'
                )}>
                  <option.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <span className={cn(
                  'font-semibold text-body text-center transition-colors',
                  value === option.value ? 'text-cedro-black' : 'text-gray-700'
                )}>
                  {option.label}
                </span>
                <p className={cn(
                  'mt-1 text-caption text-center transition-colors',
                  value === option.value ? 'text-cedro-yellow/80' : 'text-gray-500'
                )}>
                  {option.description}
                </p>

                {/* Indicador visual de seleção */}
                <AnimatePresence>
                  {value === option.value && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-cedro-yellow flex items-center justify-center"
                    >
                      <svg className="h-3.5 w-3.5 text-cedro-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.label>
          ))}
        </div>
      </RadioGroup>
    </fieldset>
  );
}