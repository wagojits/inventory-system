export interface Command {}
export interface Query {}

export interface RequestHandler<T, R = any> {
  execute(request: T): Promise<R>;
}

export type CommandHandler<C extends Command, R = any> = RequestHandler<C, R>;
export type QueryHandler<Q extends Query, R = any> = RequestHandler<Q, R>;
