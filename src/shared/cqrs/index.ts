export interface Command {}
export interface Query {}

export interface RequestHandler<T, R = unknown> {
  execute(request: T): Promise<R>;
}

export type CommandHandler<C extends Command, R = unknown> = RequestHandler<
  C,
  R
>;
export type QueryHandler<Q extends Query, R = unknown> = RequestHandler<Q, R>;
