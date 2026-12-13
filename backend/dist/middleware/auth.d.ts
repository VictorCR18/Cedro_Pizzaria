import { Request, Response, NextFunction } from 'express';
export interface AuthPayload {
    sub: string;
    role: 'admin';
    iat: number;
    exp: number;
}
declare global {
    namespace Express {
        interface Request {
            user?: AuthPayload;
        }
    }
}
export declare const authRequired: (req: Request, _res: Response, next: NextFunction) => void;
export declare const generateAdminToken: (userId: string) => string;
//# sourceMappingURL=auth.d.ts.map