import { Router } from 'express';
import { getCart, addToCart, removeFromCart } from '../../controllers/cart.controller.js';

const router = Router();

router.get('/', getCart);
router.post('/add', addToCart);
router.post('/remove', removeFromCart);

export default router;


