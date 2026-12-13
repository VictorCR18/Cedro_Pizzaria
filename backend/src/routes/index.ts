import { Router } from 'express';
import categoryRoutes from './categories';
import productRoutes from './products';
import orderRoutes from './orders';
import authRoutes from './auth';
import uploadRoutes from './upload';

const router = Router();

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/upload', uploadRoutes);

export default router;