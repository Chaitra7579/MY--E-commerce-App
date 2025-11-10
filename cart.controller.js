// Cart controller: handles server-side cart operations keyed by cartId.
// - getCart: returns current cart items and subtotal
// - addToCart: upserts a cart, increments or adds a line item, returns updated cart
// - removeFromCart: removes a line item, returns updated cart
import crypto from 'crypto';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';

function generateCartId() {
  return crypto.randomBytes(12).toString('hex');
}

export async function getCart(req, res, next) {
  try {
    const { cartId } = req.query;
    if (!cartId) return res.json({ cartId: null, items: [], subtotal: 0 });
    const cart = await Cart.findOne({ cartId }).populate('items.product').lean();
    if (!cart) return res.json({ cartId, items: [], subtotal: 0 });
    const items = cart.items.map((it) => ({
      product: {
        id: it.product._id.toString(),
        name: it.product.name,
        price: it.product.price,
        image: it.product.image
      },
      quantity: it.quantity
    }));
    const subtotal = items.reduce((sum, it) => sum + it.product.price * it.quantity, 0);
    res.json({ cartId, items, subtotal });
  } catch (err) {
    next(err);
  }
}

export async function addToCart(req, res, next) {
  try {
    let { cartId, productId, quantity } = req.body || {};
    if (!productId) return res.status(400).json({ error: 'productId is required' });
    quantity = Math.max(1, Number(quantity) || 1);
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (!cartId) cartId = generateCartId();
    const cart = await Cart.findOneAndUpdate(
      { cartId },
      {},
      { new: true, upsert: true }
    );
    const idx = cart.items.findIndex((it) => it.product.toString() === productId);
    if (idx >= 0) {
      cart.items[idx].quantity += quantity;
    } else {
      cart.items.push({ product: product._id, quantity });
    }
    await cart.save();
    req.query.cartId = cartId;
    return getCart(req, res, next);
  } catch (err) {
    next(err);
  }
}

export async function removeFromCart(req, res, next) {
  try {
    const { cartId, productId } = req.body || {};
    if (!cartId || !productId) return res.status(400).json({ error: 'cartId and productId are required' });
    const cart = await Cart.findOne({ cartId });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });
    cart.items = cart.items.filter((it) => it.product.toString() !== productId);
    await cart.save();
    req.query.cartId = cartId;
    return getCart(req, res, next);
  } catch (err) {
    next(err);
  }
}


