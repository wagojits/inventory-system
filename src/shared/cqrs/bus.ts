import { Command, Query, CommandHandler, QueryHandler } from '.';
import { AppError } from '../infrastructure/errors';

export class CQRSBus {
  private commandHandlers = new Map<string, CommandHandler<any, unknown>>();
  private queryHandlers = new Map<string, QueryHandler<any, unknown>>();

  registerCommand<C extends Command, R = any>(
    commandName: string,
    handler: CommandHandler<C, R>
  ) {
    if (this.commandHandlers.has(commandName)) {
      throw new Error(
        `Command handler for ${commandName} is already registered`
      );
    }
    this.commandHandlers.set(commandName, handler);
  }

  registerQuery<Q extends Query, R = any>(
    queryName: string,
    handler: QueryHandler<Q, R>
  ) {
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

    return (handler as CommandHandler<Command, R>).execute(command);
  }

  async executeQuery<R>(query: Query): Promise<R> {
    const name = query.constructor.name;
    const handler = this.queryHandlers.get(name);

    if (!handler) {
      throw new AppError(`No handler registered for query: ${name}`, 500);
    }

    return (handler as QueryHandler<Query, R>).execute(query);
  }
}

export const bus = new CQRSBus();
