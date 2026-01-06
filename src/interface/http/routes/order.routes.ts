import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';

const router = Router();
const controller = new OrderController();

router.post('/', controller.create);

router.get('/', controller.list);

export { router as orderRoutes };
