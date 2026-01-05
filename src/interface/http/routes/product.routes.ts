import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';

const router = Router();
const controller = new ProductController();

router.post('/', controller.create);

router.get('/', controller.list);

router.post('/:id/restock', controller.restock);
router.post('/:id/sell', controller.sell);

export { router as productRoutes };
