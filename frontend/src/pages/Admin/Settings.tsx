'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { KeyRound, Eye, EyeOff } from 'lucide-react';
import { isAxiosError } from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { changePasswordSchema, type ChangePasswordFormData } from '../../lib/validations';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { cn, getErrorMessage } from '../../lib/utils';

type PasswordField = 'current' | 'new' | 'confirm';

export function AdminSettings() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const prefersReducedMotion = useReducedMotion();
  const [showPasswords, setShowPasswords] = useState<Record<PasswordField, boolean>>({
    current: false,
    new: false,
    confirm: false,
  });
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const togglePasswordVisibility = (field: PasswordField) => {
    setShowPasswords((visible) => ({ ...visible, [field]: !visible[field] }));
  };

  const onSubmit = async (data: ChangePasswordFormData) => {
    setApiError(null);
    try {
      await api.changePassword(data.currentPassword, data.newPassword);
      toast.success('Senha alterada com sucesso!', {
        description: 'Entre novamente com a nova senha.',
      });
      logout();
      navigate('/admin/login', { replace: true });
    } catch (error) {
      const message =
        isAxiosError<{ error?: string }>(error) && error.response?.data?.error
          ? error.response.data.error
          : getErrorMessage(error, 'Não foi possível alterar a senha. Tente novamente.');
      setApiError(message);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display font-bold text-display-lg text-cedro-black dark:text-gray-100">Configurações</h1>
        <p className="mt-1 text-body text-gray-500 dark:text-gray-400">
          Gerencie o acesso ao painel administrativo
        </p>
      </motion.div>

      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={prefersReducedMotion ? { duration: 0 } : { delay: 0.1 }}
        aria-labelledby="change-password-heading"
        className="max-w-xl rounded-2xl border border-gray-100 bg-white p-6 shadow-soft dark:border-gray-800 dark:bg-gray-900 sm:p-8"
      >
        <div className="mb-6 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cedro-yellow/10">
            <KeyRound className="h-5 w-5 text-cedro-yellow" aria-hidden="true" />
          </div>
          <div>
            <h2 id="change-password-heading" className="font-semibold text-body-lg text-cedro-black dark:text-gray-100">
              Trocar senha
            </h2>
            <p className="mt-1 text-body-sm text-gray-500 dark:text-gray-400">
              Mínimo de 8 caracteres. Após salvar, você voltará para a tela de login.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="current-password" className="label dark:text-gray-200">
              Senha atual
            </label>
            <div className="relative">
              <input
                id="current-password"
                type={showPasswords.current ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Digite sua senha atual…"
                aria-invalid={errors.currentPassword ? 'true' : 'false'}
                aria-describedby={errors.currentPassword ? 'current-password-error' : undefined}
                className={cn(
                  'input pr-12 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500',
                  errors.currentPassword && 'input-error'
                )}
                {...register('currentPassword')}
              />
              <button
                type="button"
                onClick={() => togglePasswordVisibility('current')}
                className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-gray-400 transition-colors hover:text-cedro-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cedro-yellow dark:hover:text-gray-100"
                aria-label={showPasswords.current ? 'Ocultar senha atual' : 'Mostrar senha atual'}
                aria-pressed={showPasswords.current}
              >
                {showPasswords.current ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.currentPassword && (
              <p id="current-password-error" className="error-message" role="alert">
                {errors.currentPassword.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="new-password" className="label dark:text-gray-200">
              Nova senha
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showPasswords.new ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Mínimo de 8 caracteres…"
                aria-invalid={errors.newPassword ? 'true' : 'false'}
                aria-describedby={errors.newPassword ? 'new-password-error' : undefined}
                className={cn(
                  'input pr-12 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500',
                  errors.newPassword && 'input-error'
                )}
                {...register('newPassword')}
              />
              <button
                type="button"
                onClick={() => togglePasswordVisibility('new')}
                className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-gray-400 transition-colors hover:text-cedro-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cedro-yellow dark:hover:text-gray-100"
                aria-label={showPasswords.new ? 'Ocultar nova senha' : 'Mostrar nova senha'}
                aria-pressed={showPasswords.new}
              >
                {showPasswords.new ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.newPassword && (
              <p id="new-password-error" className="error-message" role="alert">
                {errors.newPassword.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="confirm-password" className="label dark:text-gray-200">
              Confirmar nova senha
            </label>
            <div className="relative">
              <input
                id="confirm-password"
                type={showPasswords.confirm ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repita a nova senha…"
                aria-invalid={errors.confirmPassword ? 'true' : 'false'}
                aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
                className={cn(
                  'input pr-12 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500',
                  errors.confirmPassword && 'input-error'
                )}
                {...register('confirmPassword')}
              />
              <button
                type="button"
                onClick={() => togglePasswordVisibility('confirm')}
                className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-gray-400 transition-colors hover:text-cedro-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cedro-yellow dark:hover:text-gray-100"
                aria-label={showPasswords.confirm ? 'Ocultar confirmação de senha' : 'Mostrar confirmação de senha'}
                aria-pressed={showPasswords.confirm}
              >
                {showPasswords.confirm ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p id="confirm-password-error" className="error-message" role="alert">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {apiError && (
            <p
              role="alert"
              className="rounded-lg bg-cedro-red-bg px-3 py-2 text-body-sm text-cedro-red dark:bg-red-950/50 dark:text-red-300"
            >
              {apiError}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full sm:w-auto"
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Salvando…' : 'Salvar nova senha'}
          </Button>
        </form>
      </motion.section>
    </div>
  );
}
