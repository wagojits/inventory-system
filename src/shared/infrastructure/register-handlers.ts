import {
  CreateProductCommand,
  CreateProductHandler,
} from '../../modules/inventory/commands/create-product.command';
import {
  RestockProductCommand,
  RestockProductHandler,
} from '../../modules/inventory/commands/restock-product.command';
import {
  SellProductCommand,
  SellProductHandler,
} from '../../modules/inventory/commands/sell-product.command';
import { ProductDocument } from '../../modules/inventory/models/product.model';
import {
  GetProductsHandler,
  GetProductsQuery,
} from '../../modules/inventory/queries/get-products.query';
import { bus } from '../cqrs/bus';

export const registerHandlers = () => {
  bus.registerCommand(CreateProductCommand.name, new CreateProductHandler());

  bus.registerQuery<GetProductsQuery, ProductDocument[]>(
    GetProductsQuery.name,
    new GetProductsHandler()
  );

  bus.registerCommand<RestockProductCommand, void>(
    RestockProductCommand.name,
    new RestockProductHandler()
  );

  bus.registerCommand<SellProductCommand, void>(
    SellProductCommand.name,
    new SellProductHandler()
  );
};
