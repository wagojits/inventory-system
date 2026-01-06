import { Schema, model, Document } from 'mongoose';

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderDocument extends Document {
  customerId: string;
  items: OrderItem[];
  totalAmount: number;
  discountName: string | null;
  discountAmount: number;
  createdAt: Date;
}

const OrderSchema = new Schema<OrderDocument>(
  {
    customerId: { type: String, required: true },
    items: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        quantity: { type: Number, required: true, min: 1 },
        unitPrice: { type: Number, required: true },
      },
    ],
    totalAmount: { type: Number, required: true },
    discountName: { type: String, default: null },
    discountAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const OrderModel = model<OrderDocument>('Order', OrderSchema);
