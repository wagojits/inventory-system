import { Query, QueryHandler } from '../../../shared/cqrs';
import { ProductDocument, ProductModel } from '../models/product.model';

export class GetProductsQuery implements Query {}

export class GetProductsHandler implements QueryHandler<
  GetProductsQuery,
  ProductDocument[]
> {
  async execute(query: GetProductsQuery): Promise<ProductDocument[]> {
    return ProductModel.find().sort({ createdAt: -1 });
  }
}
