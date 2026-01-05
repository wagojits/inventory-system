import { NextFunction, Request, Response } from 'express';
import { CreateProductSchema } from '../../../modules/inventory/dtos/product.dto';
import { CreateProductCommand } from '../../../modules/inventory/commands/create-product.command';
import { bus } from '../../../shared/cqrs/bus';
import { GetProductsQuery } from '../../../modules/inventory/queries/get-products.query';
import { ProductDocument } from '../../../modules/inventory/models/product.model';
import { ChangeStockSchema } from '../../../modules/inventory/dtos/stock.dto';
import { RestockProductCommand } from '../../../modules/inventory/commands/restock-product.command';
import { SellProductCommand } from '../../../modules/inventory/commands/sell-product.command';

export class ProductController {
  public create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = CreateProductSchema.parse(req.body);

      const command = new CreateProductCommand(validatedData);
      const productId = await bus.executeCommand<string>(command);

      res.status(201).json({
        id: productId,
        message: 'Product created successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  public list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = new GetProductsQuery();
      const products = await bus.executeQuery<ProductDocument[]>(query);

      res.status(200).json({
        data: products,
        count: products.length,
      });
    } catch (error) {
      next(error);
    }
  };

  public restock = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { amount } = ChangeStockSchema.parse(req.body);

      await bus.executeCommand(new RestockProductCommand(id, amount));

      res.status(200).json({ message: 'Stock increased successfully' });
    } catch (error) {
      next(error);
    }
  };

  public sell = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { amount } = ChangeStockSchema.parse(req.body);

      await bus.executeCommand(new SellProductCommand(id, amount));

      res.status(200).json({ message: 'Item sold successfully' });
    } catch (error) {
      next(error);
    }
  };
}
