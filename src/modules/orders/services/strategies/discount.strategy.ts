import { ProductDocument } from '../../../inventory/models/product.model';

export interface CartItem {
  product: ProductDocument;
  quantity: number;
}

export interface PricingContext {
  items: CartItem[];
  baseTotal: number; // Total after location adjustment
  totalQuantity: number;
  date: Date;
}

export interface DiscountStrategy {
  name: string;
  calculateDiscount(context: PricingContext): number;
}
