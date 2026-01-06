import { Query, QueryHandler } from '../../../shared/cqrs';
import { OrderModel, OrderDocument } from '../models/order.model';

export class GetOrdersQuery implements Query {}

export class GetOrdersHandler implements QueryHandler<
  GetOrdersQuery,
  OrderDocument[]
> {
  async execute(query: GetOrdersQuery): Promise<OrderDocument[]> {
    return OrderModel.find()
      .populate('items.productId', 'name price category')
      .sort({ createdAt: -1 });
  }
}
