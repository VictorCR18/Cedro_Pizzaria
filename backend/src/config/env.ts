import { config } from 'dotenv';
import { basename, resolve } from 'node:path';

config();
if (basename(process.cwd()) === 'backend') {
  config({ path: resolve(process.cwd(), '..', '.env') });
}

const required = ['DATABASE_URL', 'JWT_SECRET'];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Variável de ambiente obrigatória não definida: ${key}`);
  }
}

const nodeEnv = (process.env.NODE_ENV ?? 'development') as 'development' | 'production' | 'test';
const adminPassword = process.env.ADMIN_PASSWORD ?? 'cedro2024';
if (nodeEnv === 'production' && adminPassword === 'cedro2024') {
  throw new Error('Defina uma ADMIN_PASSWORD exclusiva para o ambiente de produção.');
}

export const env = {
  PORT: Number(process.env.PORT ?? 3333),
  NODE_ENV: nodeEnv,
  DATABASE_URL: process.env.DATABASE_URL!,
  JWT_SECRET: process.env.JWT_SECRET!,
  ADMIN_PASSWORD: adminPassword,
  CLOUDFLARE_R2_ENDPOINT: process.env.CLOUDFLARE_R2_ENDPOINT ?? '',
  CLOUDFLARE_R2_ACCESS_KEY_ID: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID ?? '',
  CLOUDFLARE_R2_SECRET_ACCESS_KEY: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY ?? '',
  CLOUDFLARE_R2_BUCKET_NAME: process.env.CLOUDFLARE_R2_BUCKET_NAME ?? '',
  CLOUDFLARE_R2_PUBLIC_BASE_URL: process.env.CLOUDFLARE_R2_PUBLIC_BASE_URL ?? '',
  WHATSAPP_NUMBER: process.env.WHATSAPP_NUMBER ?? '5585999458074',
  WUZAPI_URL: process.env.WUZAPI_URL ?? '',
  WUZAPI_TOKEN: process.env.WUZAPI_TOKEN ?? '',
  FRONTEND_URL: (
    process.env.FRONTEND_URL ??
    (nodeEnv === 'production' ? 'https://cedropizzaria.vercel.app' : 'http://localhost:5173')
  ).replace(/\/+$/, ''),
};