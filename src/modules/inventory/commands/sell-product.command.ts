import { Command, CommandHandler } from '../../../shared/cqrs';
import { AppError } from '../../../shared/infrastructure/errors';
import { ProductModel } from '../models/product.model';

export class SellProductCommand implements Command {
  constructor(
    public readonly productId: string,
    public readonly amount: number
  ) {}
}

export class SellProductHandler implements CommandHandler<
  SellProductCommand,
  void
> {
  async execute(command: SellProductCommand): Promise<void> {
    const { productId, amount } = command;

    const product = await ProductModel.findOneAndUpdate(
      { _id: productId, stock: { $gte: amount } },
      { $inc: { stock: -amount } },
      { new: true }
    );

    if (!product) {
      const exists = await ProductModel.exists({ _id: productId });
      if (exists) {
        throw new AppError('Insufficient stock', 400);
      }
      throw new AppError('Product not found', 404);
    }
  }
}
