'use client';

import { Controller, useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { MapPin, Phone, User, CreditCard, Truck, CheckCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { PaymentSelector } from './PaymentSelector';
import { checkoutSchema, type CheckoutFormData } from '../../lib/validations';
import { useCart } from '../../hooks/useCart';
import { api } from '../../services/api';
import { toast } from 'sonner';
import { digitsOnly, formatCurrency, formatPhone, getErrorMessage } from '../../lib/utils';
import { saveLastOrderId } from '../../lib/lastOrder';

interface CheckoutFormProps {
  onSuccess?: (orderId: string) => void;
}

export function CheckoutForm({ onSuccess }: CheckoutFormProps) {
  const {
    items,
    getSubtotal,
    getTotal,
    /* deliveryFee, // Comentado: taxa de entrega desativada */
    clearCart,
  } = useCart();

  const subtotal = getSubtotal();
  const total = getTotal();
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      /* deliveryFee, // Comentado: taxa de entrega desativada */
      paymentMethod: 'PIX',
    },
  });

  const paymentMethod = watch('paymentMethod');

  useEffect(() => {
    const firstError = Object.keys(errors)[0];
    if (firstError === 'customerName' || firstError === 'customerPhone' || firstError === 'address') {
      setFocus(firstError);
    }
  }, [errors, setFocus]);

  const onSubmit = async (data: CheckoutFormData) => {
    try {
      // Prepara itens para o backend
      const orderItems = items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        observation: item.observation || undefined,
      }));

      const orderData = {
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        address: data.address,
        paymentMethod: data.paymentMethod,
        items: orderItems,
        deliveryFee: 0, // Taxa de entrega desativada
      };

      // Chama API
      const response = await api.createOrder(orderData);

      saveLastOrderId(response.id);

      // Limpa carrinho
      clearCart();

      // Abre o WhatsApp em outra aba e mantém esta para acompanhar o pedido
      if (response.whatsappUrl) {
        window.open(response.whatsappUrl, '_blank', 'noopener,noreferrer');
      }

      toast.success('Pedido enviado!', {
        description: 'Abrimos o WhatsApp em outra aba. Acompanhe o status por aqui.',
      });

      onSuccess?.(response.id);
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Erro ao processar pedido');
      toast.error('Erro no pedido', { description: message });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
      {/* Resumo do pedido */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-50 rounded-2xl p-6"
      >
        <h2 className="font-semibold text-body-lg text-cedro-black mb-4 flex items-center gap-2">
          <Truck className="h-5 w-5 text-cedro-yellow" aria-hidden="true" />
          Resumo do pedido ({itemCount} item{itemCount !== 1 ? 's' : ''})
        </h2>
        <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
          {items.map((item) => (
            <motion.div
              key={item.product.id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between gap-3 py-2 border-b border-gray-200 last:border-0"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium text-body text-cedro-black truncate">
                  {item.quantity}x {item.product.name}
                </p>
                {item.observation && (
                  <p className="text-body-sm text-gray-500 truncate">{item.observation}</p>
                )}
              </div>
              <span className="font-semibold text-body text-cedro-black shrink-0">
                {formatCurrency(item.product.price * item.quantity)}
              </span>
            </motion.div>
          ))}

          <div className="flex items-center justify-between pt-2 border-t border-gray-200">
            <span className="font-medium text-gray-600">Subtotal</span>
            <span className="font-semibold text-body-lg text-cedro-black">{formatCurrency(subtotal)}</span>
          </div>
          {/* 
          <div className="flex items-center justify-between text-gray-600">
            <span className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-cedro-yellow" aria-hidden="true" />
              Taxa de entrega
            </span>
            <span className="font-medium">
              {subtotal >= 50 ? (
                <span className="text-cedro-yellow flex items-center gap-1">
                  <CheckCircle className="h-4 w-4" aria-hidden="true" />
                  Grátis
                </span>
              ) : (
                formatCurrency(deliveryFee)
              )}
            </span>
          </div>
          */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-200">
            <span className="font-bold text-body-lg text-cedro-black">Total</span>
            <span className="font-bold text-display-sm text-cedro-yellow">{formatCurrency(total)}</span>
          </div>
        </div>
      </motion.section>

      {/* Dados do cliente */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="font-semibold text-body-lg text-cedro-black mb-4 flex items-center gap-2">
          <User className="h-5 w-5 text-cedro-yellow" aria-hidden="true" />
          Seus dados
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nome completo *"
            placeholder="João da Silva"
            error={errors.customerName?.message}
            {...register('customerName')}
            autoComplete="name"
            icon={<User className="h-5 w-5 text-gray-400" />}
          />
          <Controller
            name="customerPhone"
            control={control}
            render={({ field }) => (
              <Input
                label="Telefone com DDD *"
                placeholder="(85) 99999-9999"
                error={errors.customerPhone?.message}
                name={field.name}
                ref={field.ref}
                value={formatPhone(field.value ?? '')}
                onChange={(event) => field.onChange(digitsOnly(event.target.value, 11))}
                onBlur={field.onBlur}
                type="tel"
                autoComplete="tel"
                icon={<Phone className="h-5 w-5 text-gray-400" />}
                inputMode="tel"
                maxLength={15}
              />
            )}
          />
        </div>

        <Input
          label="Endereço completo *"
          placeholder="Rua das Flores, 123 - Apto 45 - Centro"
          error={errors.address?.message}
          {...register('address')}
          autoComplete="street-address"
          icon={<MapPin className="h-5 w-5 text-gray-400" />}
          className="mt-4"
        />
      </motion.section>

      {/* Pagamento */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <PaymentSelector
          value={paymentMethod}
          onChange={(value) => setValue('paymentMethod', value, { shouldValidate: true })}
        />
        {errors.paymentMethod && (
          <p className="error-message" role="alert">
            {getErrorMessage(errors.paymentMethod.message, 'Selecione uma forma de pagamento')}
          </p>
        )}
      </motion.section>

      {/* Botão finalizar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="pt-4 border-t border-gray-100"
      >
        <Button
          type="submit"
          variant="primary"
          className="w-full"
          size="lg"
          isLoading={isSubmitting}
          disabled={isSubmitting}
        >
          <CreditCard className="h-5 w-5 mr-2" aria-hidden="true" />
          Finalizar pedido — {formatCurrency(total)}
        </Button>

        <p className="mt-4 text-center text-body-sm text-gray-500">
          Ao finalizar, você será redirecionado para o WhatsApp para confirmar o pedido.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-body-sm text-gray-500">
          <div className="flex items-center gap-1">
            <CheckCircle className="h-4 w-4 text-cedro-yellow" aria-hidden="true" />
            <span>Pagamento seguro</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle className="h-4 w-4 text-cedro-yellow" aria-hidden="true" />
            <span>Sem taxas extras</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle className="h-4 w-4 text-cedro-yellow" aria-hidden="true" />
            <span>Cancelamento grátis</span>
          </div>
        </div>
      </motion.div>
    </form>
  );
}