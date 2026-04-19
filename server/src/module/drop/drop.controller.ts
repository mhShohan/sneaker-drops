import BaseController from '@/Base/BaseController';
import dropService from './drop.service';

class DropController extends BaseController {
  createDrop = this.asyncHandler(async (req, res) => {
    const drop = await dropService.createDrop(req.body);

    this.ApiResponse.success(res, {
      statusCode: this.httpStatus.CREATED,
      message: 'Drop created successfully',
      data: drop,
    });
  });

  listDrops = this.asyncHandler(async (_req, res) => {
    const drops = await dropService.listDrops();

    this.ApiResponse.success(res, {
      statusCode: this.httpStatus.OK,
      message: 'Drops retrieved successfully',
      data: drops,
    });
  });
}

const dropController = new DropController();
export default dropController;
