import { IJWTPayload, IAuthTokens } from '../types/auth.type';
/**
 * Generate tokens that NEVER expire
 */
export declare const generateTokens: (payload: IJWTPayload) => IAuthTokens;
/**
 * Verify access token (no expiration check)
 */
export declare const verifyAccessToken: (token: string) => IJWTPayload;
/**
 * Verify refresh token (no expiration check)
 */
export declare const verifyRefreshToken: (token: string) => IJWTPayload;
/**
 * Decode token without verification (for debugging)
 */
export declare const decodeToken: (token: string) => any;
/**
 * Get token expiration time (even though tokens don't expire, for debugging)
 */
export declare const getTokenInfo: (token: string) => any;
//# sourceMappingURL=jwt.d.ts.map