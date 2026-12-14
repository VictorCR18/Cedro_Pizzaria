import 'express-async-errors';
import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler';
import routes from './routes';

export const app: Application = express();

// Segurança
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'kaleo-backend', env: process.env.NODE_ENV });
});

// Rotas da API
app.use('/api', routes);

// Middleware global de erros (deve ser o último)
app.use(errorHandler);