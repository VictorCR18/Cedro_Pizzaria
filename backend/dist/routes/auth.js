"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const validation_1 = require("../middleware/validation");
const auth_1 = require("../middleware/auth");
const env_1 = require("../config/env");
const router = (0, express_1.Router)();
const loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        password: zod_1.z.string().min(1, 'Senha obrigatória'),
    }),
});
// POST /api/auth/login - Login simulado para admin
router.post('/login', (0, validation_1.validate)(loginSchema), (req, res) => {
    const { password } = req.body;
    if (password !== env_1.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Senha incorreta' });
    }
    const token = (0, auth_1.generateAdminToken)('admin-user');
    res.json({ token, expiresIn: '8h' });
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
