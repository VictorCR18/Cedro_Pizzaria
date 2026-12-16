import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { validate } from '../middleware/validation';
import { generateAdminToken, authRequired } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { env } from '../config/env';
import { prisma } from '../lib/prisma';

const router = Router();

const ADMIN_ID = 'admin';
const BCRYPT_ROUNDS = 10;

const loginSchema = z.object({
  body: z.object({
    password: z.string().min(1, 'Senha obrigatória'),
  }),
});

const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Senha atual obrigatória'),
    newPassword: z.string().min(8, 'Nova senha deve ter pelo menos 8 caracteres'),
  }),
});

// POST /api/auth/login - Login do admin (hash no banco, ADMIN_PASSWORD só como semente inicial)
router.post('/login', validate(loginSchema), async (req, res) => {
  const { password } = req.body;

  const admin = await prisma.adminUser.findUnique({ where: { id: ADMIN_ID } });

  if (!admin) {
    if (password !== env.ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Senha incorreta' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await prisma.adminUser.create({
      data: { id: ADMIN_ID, passwordHash },
    });
  } else {
    const passwordMatches = await bcrypt.compare(password, admin.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Senha incorreta' });
    }
  }

  const token = generateAdminToken('admin-user');
  res.json({ token, expiresIn: '8h' });
});

// PUT /api/auth/password - Troca a senha do admin autenticado
router.put('/password', authRequired, validate(changePasswordSchema), async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const admin = await prisma.adminUser.findUnique({ where: { id: ADMIN_ID } });

  const currentMatches = admin
    ? await bcrypt.compare(currentPassword, admin.passwordHash)
    : currentPassword === env.ADMIN_PASSWORD;

  if (!currentMatches) {
    throw new AppError('Senha atual incorreta', 400);
  }

  if (currentPassword === newPassword) {
    throw new AppError('Nova senha deve ser diferente da atual', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.adminUser.upsert({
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

export default router;
