"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const validation_1 = require("../middleware/validation");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const env_1 = require("../config/env");
const prisma_1 = require("../lib/prisma");
const router = (0, express_1.Router)();
const ADMIN_ID = 'admin';
const BCRYPT_ROUNDS = 10;
const loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        password: zod_1.z.string().min(1, 'Senha obrigatória'),
    }),
});
const changePasswordSchema = zod_1.z.object({
    body: zod_1.z.object({
        currentPassword: zod_1.z.string().min(1, 'Senha atual obrigatória'),
        newPassword: zod_1.z.string().min(8, 'Nova senha deve ter pelo menos 8 caracteres'),
    }),
});
// POST /api/auth/login - Login do admin (hash no banco, ADMIN_PASSWORD só como semente inicial)
router.post('/login', (0, validation_1.validate)(loginSchema), async (req, res) => {
    const { password } = req.body;
    const admin = await prisma_1.prisma.adminUser.findUnique({ where: { id: ADMIN_ID } });
    if (!admin) {
        if (password !== env_1.env.ADMIN_PASSWORD) {
            return res.status(401).json({ error: 'Senha incorreta' });
        }
        const passwordHash = await bcryptjs_1.default.hash(password, BCRYPT_ROUNDS);
        await prisma_1.prisma.adminUser.create({
            data: { id: ADMIN_ID, passwordHash },
        });
    }
    else {
        const passwordMatches = await bcryptjs_1.default.compare(password, admin.passwordHash);
        if (!passwordMatches) {
            return res.status(401).json({ error: 'Senha incorreta' });
        }
    }
    const token = (0, auth_1.generateAdminToken)('admin-user');
    res.json({ token, expiresIn: '8h' });
});
// PUT /api/auth/password - Troca a senha do admin autenticado
router.put('/password', auth_1.authRequired, (0, validation_1.validate)(changePasswordSchema), async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const admin = await prisma_1.prisma.adminUser.findUnique({ where: { id: ADMIN_ID } });
    const currentMatches = admin
        ? await bcryptjs_1.default.compare(currentPassword, admin.passwordHash)
        : currentPassword === env_1.env.ADMIN_PASSWORD;
    if (!currentMatches) {
        throw new errorHandler_1.AppError('Senha atual incorreta', 400);
    }
    if (currentPassword === newPassword) {
        throw new errorHandler_1.AppError('Nova senha deve ser diferente da atual', 400);
    }
    const passwordHash = await bcryptjs_1.default.hash(newPassword, BCRYPT_ROUNDS);
    await prisma_1.prisma.adminUser.upsert({
        where: { id: ADMIN_ID },
        create: { id: ADMIN_ID, passwordHash },
        update: { passwordHash },
    });
    res.json({ success: true });
});
// GET /api/auth/me - Verifica token atual
router.get('/me', (req, res) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Token não fornecido' });
    }
    res.json({ authenticated: true });
});
exports.default = router;
