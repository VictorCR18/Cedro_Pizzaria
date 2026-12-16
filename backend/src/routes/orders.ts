import { Router } from 'express';
import { authRequired } from '../middleware/auth';
import { validate } from '../middleware/validation';
import * as ctrl from '../controllers/orders';
import {
  createOrderSchema,
  updateOrderStatusSchema,
  orderParamsSchema,
  orderQuerySchema,
} from '../validators/order';

const router = Router();

// Cliente (público)
router.post('/', validate(createOrderSchema), ctrl.createOrder as any);
router.get('/:id/tracking', validate(orderParamsSchema), ctrl.getOrderTracking as any);

// Admin (protegidas)
router.get('/', authRequired, validate(orderQuerySchema), ctrl.listOrders as any);
router.get('/stats', authRequired, ctrl.getOrderStats as any);
router.get('/chart', authRequired, ctrl.getSalesChart as any);
router.get('/:id', authRequired, validate(orderParamsSchema), ctrl.getOrder as any);
router.patch('/:id/status', authRequired, validate(updateOrderStatusSchema), ctrl.updateOrderStatus as any);

export default router;