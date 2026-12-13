import { Request, Response } from 'express';
import type { CreateCategoryInput, UpdateCategoryInput, CategoryParams } from '../validators/category';
export declare function listCategories(_req: Request, res: Response): Promise<void>;
export declare function getCategory(req: Request<CategoryParams>, res: Response): Promise<void>;
export declare function createCategory(req: Request<{}, {}, CreateCategoryInput>, res: Response): Promise<void>;
export declare function updateCategory(req: Request<CategoryParams, {}, UpdateCategoryInput>, res: Response): Promise<void>;
export declare function deleteCategory(req: Request<CategoryParams>, res: Response): Promise<void>;
//# sourceMappingURL=categories.d.ts.map