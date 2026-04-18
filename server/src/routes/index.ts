import authRoutes from '@/module/auth/auth.routes';
import { type IRouter, Router } from 'express';

const rootRouter: IRouter = Router();

rootRouter.use('/auth', authRoutes);

export default rootRouter;
