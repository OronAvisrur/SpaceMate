"use strict";
// src/utils/jwt.ts - Fixed version with proper error handling
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTokenInfo = exports.decodeToken = exports.verifyRefreshToken = exports.verifyAccessToken = exports.generateTokens = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// Get JWT secrets from environment with validation
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
// Validate that secrets exist
if (!JWT_SECRET) {
    console.error('❌ JWT_SECRET is missing from environment variables!');
    console.error('Please add JWT_SECRET to your .env file');
    process.exit(1);
}
if (!JWT_REFRESH_SECRET) {
    console.error('❌ JWT_REFRESH_SECRET is missing from environment variables!');
    console.error('Please add JWT_REFRESH_SECRET to your .env file');
    process.exit(1);
}
// Log that secrets are loaded (without showing the actual values)
console.log('✅ JWT secrets loaded successfully');
/**
 * Generate tokens that NEVER expire
 */
const generateTokens = (payload) => {
    try {
        // Access token with NO expiration
        const accessToken = jsonwebtoken_1.default.sign(payload, JWT_SECRET, {
            issuer: 'spacemate-app',
            audience: 'spacemate-users',
            algorithm: 'HS256'
        });
        // Refresh token with NO expiration  
        const refreshToken = jsonwebtoken_1.default.sign(payload, JWT_REFRESH_SECRET, {
            issuer: 'spacemate-app',
            audience: 'spacemate-users',
            algorithm: 'HS256'
        });
        console.log('🔑 Tokens generated successfully for user:', payload.email);
        return { accessToken, refreshToken };
    }
    catch (error) {
        console.error('❌ Token generation failed:', error.message);
        throw new Error(`Token generation failed: ${error.message}`);
    }
};
exports.generateTokens = generateTokens;
/**
 * Verify access token (no expiration check)
 */
const verifyAccessToken = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET, {
            issuer: 'spacemate-app',
            audience: 'spacemate-users',
            algorithms: ['HS256']
        });
        return decoded;
    }
    catch (error) {
        if (error.name === 'JsonWebTokenError') {
            throw new Error('Invalid access token');
        }
        if (error.name === 'NotBeforeError') {
            throw new Error('Access token not active yet');
        }
        throw new Error('Access token verification failed');
    }
};
exports.verifyAccessToken = verifyAccessToken;
/**
 * Verify refresh token (no expiration check)
 */
const verifyRefreshToken = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_REFRESH_SECRET, {
            issuer: 'spacemate-app',
            audience: 'spacemate-users',
            algorithms: ['HS256']
        });
        return decoded;
    }
    catch (error) {
        if (error.name === 'JsonWebTokenError') {
            throw new Error('Invalid refresh token');
        }
        if (error.name === 'NotBeforeError') {
            throw new Error('Refresh token not active yet');
        }
        throw new Error('Refresh token verification failed');
    }
};
exports.verifyRefreshToken = verifyRefreshToken;
/**
 * Decode token without verification (for debugging)
 */
const decodeToken = (token) => {
    try {
        return jsonwebtoken_1.default.decode(token);
    }
    catch (error) {
        console.log('❌ Token decode failed:', error);
        return null;
    }
};
exports.decodeToken = decodeToken;
/**
 * Get token expiration time (even though tokens don't expire, for debugging)
 */
const getTokenInfo = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.decode(token);
        if (decoded) {
            return {
                userId: decoded.userId,
                email: decoded.email,
                issuer: decoded.iss,
                audience: decoded.aud,
                issuedAt: decoded.iat ? new Date(decoded.iat * 1000) : null,
                expiresAt: decoded.exp ? new Date(decoded.exp * 1000) : 'Never (no expiration)',
            };
        }
        return null;
    }
    catch (error) {
        return null;
    }
};
exports.getTokenInfo = getTokenInfo;
//# sourceMappingURL=jwt.js.map