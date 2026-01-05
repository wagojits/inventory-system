import { Command, CommandHandler } from '../../../shared/cqrs';
import { ProductModel } from '../models/product.model';
import { AppError } from '../../../shared/infrastructure/errors';

export class RestockProductCommand implements Command {
  constructor(
    public readonly productId: string,
    public readonly amount: number
  ) {}
}

export class RestockProductHandler implements CommandHandler<
  RestockProductCommand,
  void
> {
  async execute(command: RestockProductCommand): Promise<void> {
    const { productId, amount } = command;

    const product = await ProductModel.findByIdAndUpdate(
      productId,
      { $inc: { stock: amount } },
      { new: true }
    );

    if (!product) {
      throw new AppError('Product not found', 404);
    }
  }
}
