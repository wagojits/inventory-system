import { Command, CommandHandler } from '../../../shared/cqrs';
import { CreateProductDto } from '../dtos/product.dto';
import { ProductModel } from '../models/product.model';

export class CreateProductCommand implements Command {
  constructor(public readonly data: CreateProductDto) {}
}

export class CreateProductHandler implements CommandHandler<
  CreateProductCommand,
  string
> {
  async execute(command: CreateProductCommand) {
    const { data } = command;

    const product = new ProductModel({
      name: data.name,
      description: data.description,
      price: data.price,
      stock: data.stock,
      category: data.category,
    });

    await product.save();

    return product._id.toString();
  }
}
