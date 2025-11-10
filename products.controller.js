// Products controller: reads product documents from MongoDB and maps to API shape.
import { Product } from '../models/Product.js';

export async function listProducts(_req, res, next) {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).lean();
    res.json(
      products.map((p) => ({
        id: p._id.toString(),
        name: p.name,
        price: p.price,
        image: p.image,
        description: p.description
      }))
    );
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req, res, next) {
  try {
    const { id } = req.params;
    const p = await Product.findById(id).lean();
    if (!p) return res.status(404).json({ error: 'Product not found' });
    res.json({
      id: p._id.toString(),
      name: p.name,
      price: p.price,
      image: p.image,
      description: p.description
    });
  } catch (err) {
    next(err);
  }
}


