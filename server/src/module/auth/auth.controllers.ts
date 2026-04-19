import BaseController from '@/Base/BaseController';
import { authService } from './auth.services';

/**
 * AuthController
 * @extends BaseController
 * @description Handles auth: register, login.
 */
class AuthController extends BaseController {
  register = this.asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);

    this.ApiResponse.success(res, {
      statusCode: this.httpStatus.CREATED,
      message: 'User registered successfully',
      data: result.user,
    });
  });

  login = this.asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);

    this.ApiResponse.success(res, {
      statusCode: this.httpStatus.OK,
      message: 'Login successful',
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  });

  getProfile = this.asyncHandler(async (req, res) => {
    const user = await authService.getProfile(req.user.id);

    this.ApiResponse.success(res, {
      statusCode: this.httpStatus.OK,
      message: 'User profile fetched successfully',
      data: user,
    });
  });
}

const authController = new AuthController();
export default authController;
