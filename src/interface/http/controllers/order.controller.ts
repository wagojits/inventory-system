import { Request, Response, NextFunction } from 'express';
import { bus } from '../../../shared/cqrs/bus';
import { CreateOrderCommand } from '../../../modules/orders/commands/create-order.command';
import { CreateOrderSchema } from '../../../modules/orders/dtos/order.dto';
import { GetOrdersQuery } from '../../../modules/orders/queries/get-orders.query';
import { OrderDocument } from '../../../modules/orders/models/order.model';

export class OrderController {
  public create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = CreateOrderSchema.parse(req.body);

      const command = new CreateOrderCommand(validatedData);
      const orderId = await bus.executeCommand<string>(command);

      res.status(201).json({
        message: 'Order placed successfully',
        id: orderId,
      });
    } catch (error) {
      next(error);
    }
  };

  public list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = new GetOrdersQuery();
      const orders = await bus.executeQuery<OrderDocument[]>(query);

      res.status(200).json({
        data: orders,
        count: orders.length,
      });
    } catch (error) {
      next(error);
    }
  };
}
