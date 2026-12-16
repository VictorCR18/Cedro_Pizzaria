import { Router } from 'express';
import multer from 'multer';
import { authRequired } from '../middleware/auth';
import { deleteUploadedImage, uploadImage } from '../services/r2';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// Configuração do multer para upload em memória
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new AppError('O arquivo deve ser uma imagem', 400));
    }
    cb(null, true);
  },
});

// POST /api/upload - Upload de imagem para Cloudflare (admin)
router.post('/', authRequired, upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Nenhum arquivo enviado' });
  }

  try {
    const result = await uploadImage(req.file.buffer, req.file.originalname, req.file.mimetype);
    res.status(201).json(result);
  } catch (error) {
    console.error('Erro no upload:', error);
    throw error;
  }
});

router.delete('/:id', authRequired, async (req, res) => {
  await deleteUploadedImage(req.params.id);
  res.status(204).send();
});

export default router;