import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './shared/infrastructure/config';
import { connectDatabase } from './shared/infrastructure/database';
import { errorHandler } from './interface/http/middleware/error-handler';

class Server {
  public app: Application;

  constructor() {
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  private setupMiddleware(): void {
    this.app.use(helmet());
    this.app.use(cors());
    this.app.use(express.json());
  }

  private setupRoutes(): void {
    this.app.get('/health', (req, res) => {
      res.status(200).json({ status: 'UP', timestamp: new Date() });
    });

    // this.app.use('/products', productRoutes);
  }

  private setupErrorHandling(): void {
    this.app.use(errorHandler);
  }

  public start(): void {
    this.app.listen(config.PORT, () => {
      console.log(
        `Server running in ${config.NODE_ENV} mode on port ${config.PORT}`
      );
    });
  }
}

async function bootstrap() {
  await connectDatabase();
  const server = new Server();
  server.start();
}

bootstrap();
