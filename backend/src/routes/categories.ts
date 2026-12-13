import { Router } from 'express';
import { authRequired } from '../middleware/auth';
import { validate } from '../middleware/validation';
import * as ctrl from '../controllers/categories';
import {
  createCategorySchema,
  updateCategorySchema,
  categoryParamsSchema,
} from '../validators/category';

const router = Router();

// Públicas
router.get('/', ctrl.listCategories as any);
router.get('/:id', validate(categoryParamsSchema), ctrl.getCategory as any);

// Admin (protegidas)
router.post('/', authRequired, validate(createCategorySchema), ctrl.createCategory as any);
router.put('/:id', authRequired, validate(updateCategorySchema), ctrl.updateCategory as any);
router.delete('/:id', authRequired, validate(categoryParamsSchema), ctrl.deleteCategory as any);

export default router;