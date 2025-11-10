import { Router } from 'express';
import healthRoutes from './modules/health.routes.js';
import productsRoutes from './modules/products.routes.js';
import cartRoutes from './modules/cart.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/products', productsRoutes);
router.use('/cart', cartRoutes);

export default router;


