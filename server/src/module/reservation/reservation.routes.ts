import { Router } from 'express';
import reservationController from './reservation.controller';
import verifyAuth from '@/middleware/verifyAuth';
import validateRequest from '@/middleware/validateRequest';
import { createReservationSchema } from './reservation.schema';

const reservationRoutes: Router = Router();

reservationRoutes.use(verifyAuth);

reservationRoutes.post(
  '/',
  validateRequest(createReservationSchema),
  reservationController.createReservation,
);
reservationRoutes.get('/', reservationController.getUserReservations);
reservationRoutes.delete('/:id', reservationController.cancelReservation);

export default reservationRoutes;
