import { Command, Query, CommandHandler, QueryHandler } from '.';
import { AppError } from '../infrastructure/errors';

export class CQRSBus {
  private commandHandlers = new Map<string, CommandHandler<any, any>>();
  private queryHandlers = new Map<string, QueryHandler<any, any>>();

  registerCommand<C extends Command>(
    commandName: string,
    handler: CommandHandler<C>
  ) {
    if (this.commandHandlers.has(commandName)) {
      throw new Error(
        `Command handler for ${commandName} is already registered`
      );
    }
    this.commandHandlers.set(commandName, handler);
  }

  registerQuery<Q extends Query>(queryName: string, handler: QueryHandler<Q>) {
    if (this.queryHandlers.has(queryName)) {
      throw new Error(`Query handler for ${queryName} is already registered`);
    }
    this.queryHandlers.set(queryName, handler);
  }

  async executeCommand<R>(command: Command): Promise<R> {
    const name = command.constructor.name;
    const handler = this.commandHandlers.get(name);

    if (!handler) {
      throw new AppError(`No handler registered for command: ${name}`, 500);
    }

    return handler.execute(command);
  }

  async executeQuery<R>(query: Query): Promise<R> {
    const name = query.constructor.name;
    const handler = this.queryHandlers.get(name);

    if (!handler) {
      throw new AppError(`No handler registered for query: ${name}`, 500);
    }

    return handler.execute(query);
  }
}

export const bus = new CQRSBus();
