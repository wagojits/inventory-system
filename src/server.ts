import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './shared/infrastructure/config';
import { errorHandler } from './interface/http/middleware/error-handler';
import { productRoutes } from './interface/http/routes/product.routes';
import { notFoundHandler } from './interface/http/middleware/not-found';
import { orderRoutes } from './interface/http/routes/order.routes';

export class Server {
  public app: Application;
  private readonly globalPrefix = '/api/inventory';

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

    const apiRouter = express.Router();

    apiRouter.use('/products', productRoutes);
    apiRouter.use('/orders', orderRoutes);

    this.app.use(this.globalPrefix, apiRouter);

    this.app.use(notFoundHandler);
  }

  private setupErrorHandling(): void {
    this.app.use(errorHandler);
  }

  public start(): void {
    this.app.listen(config.PORT, () => {
      console.log(
        `🚀 Server running at http://localhost:${config.PORT}${this.globalPrefix}`
      );
    });
  }
}
