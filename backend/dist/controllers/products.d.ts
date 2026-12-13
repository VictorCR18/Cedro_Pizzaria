import { Request, Response } from 'express';
import type { CreateProductInput, UpdateProductInput, ProductParams, ProductQuery } from '../validators/product';
export declare function listProducts(req: Request<{}, {}, {}, ProductQuery>, res: Response): Promise<void>;
export declare function getProduct(req: Request<ProductParams>, res: Response): Promise<void>;
export declare function createProduct(req: Request<{}, {}, CreateProductInput>, res: Response): Promise<void>;
export declare function updateProduct(req: Request<ProductParams, {}, UpdateProductInput>, res: Response): Promise<void>;
export declare function deleteProduct(req: Request<ProductParams>, res: Response): Promise<void>;
//# sourceMappingURL=products.d.ts.map