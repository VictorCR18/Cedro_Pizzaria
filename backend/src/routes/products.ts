import { Router } from 'express';
import { authRequired } from '../middleware/auth';
import { validate } from '../middleware/validation';
import * as ctrl from '../controllers/products';
import {
  createProductSchema,
  updateProductSchema,
  productParamsSchema,
  productQuerySchema,
} from '../validators/product';

const router = Router();

// Públicas
router.get('/', validate(productQuerySchema), ctrl.listProducts as any);
router.get('/:id', validate(productParamsSchema), ctrl.getProduct as any);

// Admin (protegidas)
router.post('/', authRequired, validate(createProductSchema), ctrl.createProduct as any);
router.put('/:id', authRequired, validate(updateProductSchema), ctrl.updateProduct as any);
router.delete('/:id', authRequired, validate(productParamsSchema), ctrl.deleteProduct as any);

export default router;