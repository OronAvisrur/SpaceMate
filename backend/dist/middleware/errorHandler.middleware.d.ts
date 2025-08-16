import { Request, Response, NextFunction } from 'express';
interface CustomError extends Error {
    statusCode?: number;
    code?: number;
    keyValue?: any;
}
export declare const errorHandler: (err: CustomError, req: Request, res: Response, next: NextFunction) => void;
export declare const handleUnhandledRejection: () => void;
export {};
//# sourceMappingURL=errorHandler.middleware.d.ts.map