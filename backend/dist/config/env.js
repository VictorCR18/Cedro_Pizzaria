"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = require("dotenv");
const node_path_1 = require("node:path");
(0, dotenv_1.config)();
if ((0, node_path_1.basename)(process.cwd()) === 'backend') {
    (0, dotenv_1.config)({ path: (0, node_path_1.resolve)(process.cwd(), '..', '.env') });
}
const required = ['DATABASE_URL', 'JWT_SECRET'];
for (const key of required) {
    if (!process.env[key]) {
        throw new Error(`Variável de ambiente obrigatória não definida: ${key}`);
    }
}
exports.env = {
    PORT: Number(process.env.PORT ?? 3333),
    NODE_ENV: (process.env.NODE_ENV ?? 'development'),
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD ?? 'kaleo2024',
    CLOUDFLARE_R2_ENDPOINT: process.env.CLOUDFLARE_R2_ENDPOINT ?? '',
    CLOUDFLARE_R2_ACCESS_KEY_ID: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID ?? '',
    CLOUDFLARE_R2_SECRET_ACCESS_KEY: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY ?? '',
    CLOUDFLARE_R2_BUCKET_NAME: process.env.CLOUDFLARE_R2_BUCKET_NAME ?? '',
    CLOUDFLARE_R2_PUBLIC_BASE_URL: process.env.CLOUDFLARE_R2_PUBLIC_BASE_URL ?? '',
    WHATSAPP_NUMBER: process.env.WHATSAPP_NUMBER ?? '5585999458074',
};
