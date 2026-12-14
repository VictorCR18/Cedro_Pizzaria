'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { isAxiosError } from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { loginSchema, type LoginFormData } from '../../lib/validations';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'sonner';
import { getErrorMessage } from '../../lib/utils';

export function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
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
      navigate('/admin', { replace: true });
    } catch (error) {
      const message = isAxiosError<{ error?: string }>(error)
        ? getErrorMessage(error, 'Não foi possível entrar. Tente novamente.')
        : getErrorMessage(error, 'Não foi possível entrar. Tente novamente.');
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#11110f] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-48 top-[-12rem] h-[34rem] w-[34rem] rounded-full bg-kaleo-yellow/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-64 right-[-12rem] h-[36rem] w-[36rem] rounded-full bg-orange-500/10 blur-[130px]"
      />

      <div className="relative mx-auto grid min-h-screen w-full max-w-7xl items-center gap-12 px-4 py-8 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-12">
        <section className="hidden flex-col justify-between self-stretch py-10 lg:flex">
          <Link to="/" className="inline-flex w-fit items-center gap-3" aria-label="Kaleo Pizzaria">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-kaleo-yellow text-kaleo-black shadow-[0_8px_32px_rgba(255,215,0,0.18)]">
              <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </span>
            <span>
              <span className="block font-display text-lg font-bold leading-tight tracking-wide">KALEO</span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-white/45">Pizzaria</span>
            </span>
          </Link>

          <div className="max-w-xl py-16">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium tracking-wide text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-kaleo-yellow" />
              ÁREA ADMINISTRATIVA
            </p>
            <h1 className="mt-7 font-display text-5xl font-extrabold leading-[1.08] tracking-tight xl:text-6xl">
              O ritmo da casa,
              <br />
              <span className="text-kaleo-yellow">em boas mãos.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-white/55">
              Acompanhe pedidos e mantenha o cardápio da Kaleo sempre atualizado.
            </p>
          </div>

          <p className="text-xs font-medium tracking-[0.18em] text-white/30">
            KALEO <span className="mx-2 text-kaleo-yellow/60">/</span> PAINEL ADMINISTRATIVO
          </p>
        </section>

        <div className="mx-auto w-full max-w-[440px]">
          <Link to="/" className="mb-8 inline-flex items-center gap-3 lg:hidden" aria-label="Kaleo Pizzaria">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-kaleo-yellow text-kaleo-black">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </span>
            <span className="font-display text-lg font-bold tracking-wide">KALEO ADMIN</span>
          </Link>

          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="rounded-3xl border border-white/10 bg-[#1b1b19]/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-10"
          >
            <div className="mb-8">
              <p className="text-xs font-semibold tracking-[0.2em] text-kaleo-yellow">ACESSO RESTRITO</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white">Entre no painel</h2>
              <p className="mt-2 text-sm leading-6 text-white/50">
                Use sua senha de administrador para continuar.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
              <div>
                <label htmlFor="admin-password" className="mb-2 block text-sm font-medium text-white/85">
                  Senha de administrador
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Digite sua senha"
                    autoComplete="current-password"
                    aria-invalid={errors.password ? 'true' : 'false'}
                    aria-describedby={errors.password ? 'admin-password-error' : undefined}
                    className="h-14 w-full rounded-xl border border-white/10 bg-[#11110f] px-4 pr-12 text-sm text-white outline-none transition placeholder:text-white/30 hover:border-white/20 focus:border-kaleo-yellow/70 focus:ring-4 focus:ring-kaleo-yellow/10 aria-[invalid=true]:border-red-400"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center rounded-r-xl text-white/45 transition hover:text-kaleo-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-kaleo-yellow"
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p id="admin-password-error" className="mt-2 text-sm text-red-300" role="alert">
                    {getErrorMessage(errors.password.message, 'Senha inválida')}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full rounded-xl shadow-[0_8px_24px_rgba(255,215,0,0.12)]"
                isLoading={isLoading}
              >
                <span>{isLoading ? 'Verificando acesso...' : 'Entrar no painel'}</span>
                {!isLoading && <ArrowRight className="h-5 w-5" aria-hidden="true" />}
              </Button>
            </form>

            <div className="mt-7 border-t border-white/[0.08] pt-5">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm font-medium text-white/50 transition hover:text-kaleo-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kaleo-yellow"
              >
                Voltar ao site
                <ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" />
              </Link>
            </div>
          </motion.section>

          <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-white/35">
            <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
            Acesso exclusivo para a equipe Kaleo
          </p>
        </div>
      </div>
    </main>
  );
}
