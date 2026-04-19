import validateRequest from '@/middleware/validateRequest';
import verifyAuth from '@/middleware/verifyAuth';
import { type IRouter, Router } from 'express';
import authController from './auth.controllers';
import { loginSchema, registerSchema } from './auth.validators';

const authRoutes: IRouter = Router();

authRoutes.post('/register', validateRequest(registerSchema), authController.register);
authRoutes.post('/login', validateRequest(loginSchema), authController.login);
authRoutes.get('/me', verifyAuth, authController.getProfile);

export default authRoutes;
