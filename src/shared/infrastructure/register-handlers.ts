import {
  CreateProductCommand,
  CreateProductHandler,
} from '../../modules/inventory/commands/create-product.command';
import { bus } from '../cqrs/bus';

export const registerHandlers = () => {
  bus.registerCommand(CreateProductCommand.name, new CreateProductHandler());
};
