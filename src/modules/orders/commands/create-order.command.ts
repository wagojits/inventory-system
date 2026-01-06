import { Command, CommandHandler } from '../../../shared/cqrs';
import { ProductModel } from '../../inventory/models/product.model';
import { OrderModel } from '../models/order.model';
import { AppError } from '../../../shared/infrastructure/errors';
import { getLocationFromId } from '../utils/location.helper';
import { CartItem } from '../services/strategies/discount.strategy';
import { PricingService } from '../services/pricing.service';

export interface CreateOrderDto {
  customerId: string;
  items: { productId: string; quantity: number }[];
}

export class CreateOrderCommand implements Command {
  constructor(public readonly data: CreateOrderDto) {}
}

export class CreateOrderHandler implements CommandHandler<
  CreateOrderCommand,
  string
> {
  constructor(private readonly pricingService = new PricingService()) {}

  async execute(command: CreateOrderCommand): Promise<string> {
    const { customerId, items } = command.data;

    const productIds = items.map((i) => i.productId);
    const products = await ProductModel.find({ _id: { $in: productIds } });

    if (products.length !== items.length) {
      throw new AppError('One or more products not found', 404);
    }

    const cartItems: CartItem[] = [];
    for (const itemRequest of items) {
      const product = products.find(
        (p) => p._id.toString() === itemRequest.productId
      );
      if (!product)
        throw new AppError(`Product ${itemRequest.productId} not found`, 404);

      if (product.stock < itemRequest.quantity) {
        throw new AppError(
          `Insufficient stock for product: ${product.name}`,
          400
        );
      }
      cartItems.push({ product, quantity: itemRequest.quantity });
    }

    const location = getLocationFromId(customerId);
    const pricingResult = this.pricingService.calculateFinalPrice(
      cartItems,
      location
    );

    const session = await OrderModel.startSession();

    try {
      const orderId = await session.withTransaction(async () => {
        for (const item of cartItems) {
          const updated = await ProductModel.findOneAndUpdate(
            { _id: item.product._id, stock: { $gte: item.quantity } },
            { $inc: { stock: -item.quantity } },
            { session, new: true }
          );

          if (!updated) {
            throw new AppError(
              `Stock changed during checkout for ${item.product.name}`,
              409
            );
          }
        }

        const order = new OrderModel({
          customerId,
          items: cartItems.map((c) => ({
            productId: c.product._id,
            quantity: c.quantity,
            unitPrice: c.product.price,
          })),
          totalAmount: pricingResult.total,
          discountName: pricingResult.discountName,
          discountAmount: pricingResult.discountAmount,
        });

        await order.save({ session });

        return order._id.toString();
      });

      return orderId;
    } finally {
      await session.endSession();
    }
  }
}
