import BaseController from '@/Base/BaseController';
import reservationService from './reservation.service';

class ReservationController extends BaseController {
  createReservation = this.asyncHandler(async (req, res) => {
    const reservation = await reservationService.createReservation((req as any)?.user.id, req.body);

    return this.ApiResponse.success(res, {
      data: reservation,
      message: 'Reservation created successfully',
      statusCode: this.httpStatus.CREATED,
    });
  });

  cancelReservation = this.asyncHandler(async (req, res) => {
    const result = await reservationService.cancelReservation(
      (req as any).user.id,
      req.params.id as string,
    );

    return this.ApiResponse.success(res, {
      data: result,
      message: 'Reservation cancelled successfully',
      statusCode: this.httpStatus.OK,
    });
  });

  getUserReservations = this.asyncHandler(async (req, res) => {
    const reservations = await reservationService.getUserReservations((req as any).user.id);

    return this.ApiResponse.success(res, {
      data: reservations,
      message: 'User reservations retrieved successfully',
      statusCode: this.httpStatus.OK,
    });
  });
}

const reservationController = new ReservationController();
export default reservationController;
