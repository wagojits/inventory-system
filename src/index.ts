import { Server } from './server';
import { connectDatabase } from './shared/infrastructure/database';
import { registerHandlers } from './shared/infrastructure/register-handlers';

async function bootstrap() {
  await connectDatabase();

  registerHandlers();

  const server = new Server();
  server.start();
}

bootstrap();
