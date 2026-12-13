import { Request, Response } from 'express';
import type { CreateOrderInput, UpdateOrderStatusInput, OrderParams, OrderQuery } from '../validators/order';
export declare function listOrders(req: Request<{}, {}, {}, OrderQuery>, res: Response): Promise<void>;
export declare function getOrder(req: Request<OrderParams>, res: Response): Promise<void>;
export declare function createOrder(req: Request<{}, {}, CreateOrderInput>, res: Response): Promise<void>;
export declare function updateOrderStatus(req: Request<OrderParams, {}, UpdateOrderStatusInput>, res: Response): Promise<void>;
export declare function getOrderStats(_req: Request, res: Response): Promise<void>;
export declare function getSalesChart(_req: Request, res: Response): Promise<void>;
//# sourceMappingURL=orders.d.ts.map