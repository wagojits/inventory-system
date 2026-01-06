import mongoose, { Schema, Document } from 'mongoose';

export interface ProductDocument extends Document {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<ProductDocument>(
  {
    name: { type: String, required: true, maxlength: 50, trim: true },
    description: { type: String, required: true, maxlength: 50, trim: true },
    price: { type: Number, required: true, min: 0.01 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    category: {
      type: String,
      required: true,
      maxlength: 50,
      default: 'general',
    },
  },
  { timestamps: true, versionKey: false }
);

ProductSchema.index({ name: 1 }, { unique: true });

export const ProductModel = mongoose.model<ProductDocument>(
  'Product',
  ProductSchema
);
