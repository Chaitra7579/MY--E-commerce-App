// Mongoose Product model for catalog items displayed in the storefront.
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String },
    description: { type: String }
  },
  { timestamps: true }
);

export const Product = mongoose.model('Product', productSchema);


