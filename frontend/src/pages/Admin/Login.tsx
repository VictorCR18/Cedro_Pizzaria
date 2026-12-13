'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { loginSchema, type LoginFormData } from '../../lib/validations';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'sonner';

export function AdminLogin() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      await login(data.password);
      toast.success('Login realizado com sucesso!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Senha incorreta';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-kaleo-black via-gray-900 to-kaleo-black flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center justify-center gap-2 mb-6" aria-label="Kaleo Pizzaria">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-kaleo-yellow">
              <svg className="h-8 w-8 text-kaleo-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
          </Link>
          <h1 className="font-display font-extrabold text-display-lg text-white mb-2">Kaleo Admin</h1>
          <p className="text-gray-400">Painel administrativo da pizzaria</p>
        </div>

        {/* Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            <Input
              label="Senha de administrador"
              type={showPassword ? 'text' : 'password'}
              placeholder="Digite a senha"
              error={errors.password?.message}
              {...register('password')}
              autoComplete="current-password"
              icon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-white transition-colors"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              }
            />
            {errors.password && (
              <p className="error-message" role="alert">{errors.password.message}</p>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              size="lg"
              isLoading={isLoading}
              disabled={isLoading}
            >
              <Loader2 className="h-5 w-5 animate-spin" />
              Entrar no painel
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="text-body-sm text-gray-400 hover:text-kaleo-yellow transition-colors flex items-center justify-center gap-1"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Voltar ao site
            </Link>
          </div>
        </motion.div>

        {/* Info */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 text-center text-body-sm text-gray-500"
        >
          Acesso restrito a administradores. A senha padrão é <code className="bg-white/10 px-2 py-0.5 rounded font-mono">kaleo2024</code>
        </motion.p>
      </motion.div>
    </div>
  );
}