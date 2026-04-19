import { Router } from 'express';
import dropController from './drop.controller';
import validateRequest from '@/middleware/validateRequest';
import { createDropSchema } from './drop.validators';

const dropRoutes: Router = Router();

dropRoutes.post('/', validateRequest(createDropSchema), dropController.createDrop);
dropRoutes.get('/', dropController.listDrops);

export default dropRoutes;
