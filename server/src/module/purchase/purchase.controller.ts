import BaseController from '@/Base/BaseController';
import purchaseService from './purchase.service';

class PurchaseController extends BaseController {
  completePurchase = this.asyncHandler(async (req, res) => {
    const purchase = await purchaseService.completePurchase((req as any).user?.id, req.body);

    return this.ApiResponse.success(res, {
      data: purchase,
      statusCode: this.httpStatus.CREATED,
      message: 'Purchase completed successfully',
    });
  });
}

const purchaseController = new PurchaseController();
export default purchaseController;
