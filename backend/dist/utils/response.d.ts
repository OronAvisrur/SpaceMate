import { Response } from 'express';
/**
 * Send successful response
 */
export declare const sendSuccess: <T>(res: Response, message: string, data?: T, statusCode?: number) => Response;
/**
 * Send error response
 */
export declare const sendError: (res: Response, message: string, errors?: any[], statusCode?: number) => Response;
//# sourceMappingURL=response.d.ts.map