import authRoutes from '@/module/auth/auth.routes';
import dropRoutes from '@/module/drop/drop.routes';
import purchaseRoutes from '@/module/purchase/purchase.routes';
import reservationRoutes from '@/module/reservation/reservation.routes';
import { type IRouter, Router } from 'express';

const rootRouter: IRouter = Router();

rootRouter.use('/auth', authRoutes);
rootRouter.use('/drops', dropRoutes);
rootRouter.use('/reservations', reservationRoutes);
rootRouter.use('/purchases', purchaseRoutes);

export default rootRouter;
