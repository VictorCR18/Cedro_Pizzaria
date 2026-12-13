import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validation';
import { generateAdminToken } from '../middleware/auth';
import { env } from '../config/env';

const router = Router();

const loginSchema = z.object({
  body: z.object({
    password: z.string().min(1, 'Senha obrigatória'),
  }),
});

// POST /api/auth/login - Login simulado para admin
router.post('/login', validate(loginSchema), (req, res) => {
  const { password } = req.body;

  if (password !== env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Senha incorreta' });
  }

  const token = generateAdminToken('admin-user');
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

export default router;