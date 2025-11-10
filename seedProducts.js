// Seeds a minimal set of products if the collection is empty.
import { Product } from '../models/Product.js';

const SAMPLE_PRODUCTS = [
  {
    name: 'Minimalist Backpack',
    price: 79.99,
    image: 'https://images.unsplash.com/photo-1514477917009-389c76a86b68?q=80&w=1200&auto=format&fit=crop',
    description: 'Durable, water-resistant backpack for daily carry.'
  },
  {
    name: 'Wireless Headphones',
    price: 129.0,
    image: 'https://images.unsplash.com/photo-1518442813075-2c5e1e6a5d43?q=80&w=1200&auto=format&fit=crop',
    description: 'Active noise cancellation with 30 hours of battery life.'
  },
  {
    name: 'Smart Watch',
    price: 189.5,
    image: 'https://images.unsplash.com/photo-1518444028785-8fbcd101ebb9?q=80&w=1200&auto=format&fit=crop',
    description: 'Track health metrics with a bright AMOLED display.'
  }
];

export async function seedProductsIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(SAMPLE_PRODUCTS);
    console.log('Seeded sample products');
  }
}


