import { z } from 'zod';

export const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
  customerPhone: z.string().regex(/^\d{10,11}$/, 'Telefone deve ter 10 ou 11 dígitos (com DDD)'),
  address: z.string().min(10, 'Endereço deve ter pelo menos 10 caracteres').max(300),
  paymentMethod: z.enum(['PIX', 'CARTAO_ENTREGA', 'DINHEIRO'], {
    errorMap: () => ({ message: 'Selecione uma forma de pagamento' }),
  }),
  deliveryFee: z.number().nonnegative().default(5.0),
});

export const loginSchema = z.object({
  password: z.string().min(1, 'Senha é obrigatória'),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Informe sua senha atual'),
    newPassword: z.string().min(8, 'A nova senha deve ter pelo menos 8 caracteres'),
    confirmPassword: z.string().min(1, 'Confirme a nova senha'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'A nova senha deve ser diferente da atual',
    path: ['newPassword'],
  });

export const productSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
  description: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres').max(500),
  price: z.number().positive('Preço deve ser positivo').max(9999.99),
  imageUrl: z.string().url('URL inválida').optional().or(z.literal('')),
  categoryId: z.string().uuid('Selecione uma categoria'),
  isAvailable: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(50),
  type: z.enum(['PIZZA', 'GALETO', 'SORVETE', 'BEBIDA'], {
    errorMap: () => ({ message: 'Tipo deve ser PIZZA, GALETO, SORVETE ou BEBIDA' }),
  }),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens'),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
export type ProductFormData = z.infer<typeof productSchema>;
export type CategoryFormData = z.infer<typeof categorySchema>;