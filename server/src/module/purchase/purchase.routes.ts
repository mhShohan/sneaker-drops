import { Router } from 'express';
import purchaseController from './purchase.controller';
import verifyAuth from '@/middleware/verifyAuth';
import validateRequest from '@/middleware/validateRequest';
import { createPurchaseSchema } from './purchase.schema';

const purchaseRoutes: Router = Router();

purchaseRoutes.use(verifyAuth);
purchaseRoutes.post(
  '/',
  validateRequest(createPurchaseSchema),
  purchaseController.completePurchase,
);

export default purchaseRoutes;
