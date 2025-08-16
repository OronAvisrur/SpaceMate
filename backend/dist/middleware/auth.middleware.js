"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const jwt_1 = require("../utils/jwt");
const response_1 = require("../utils/response");
const User_1 = __importDefault(require("../models/User"));
/**
 * Authentication middleware - verifies JWT access token
 */
const authenticate = async (req, res, next) => {
    try {
        // Extract token from Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            (0, response_1.sendError)(res, 'Authorization header missing', [], 401);
            return;
        }
        if (!authHeader.startsWith('Bearer ')) {
            (0, response_1.sendError)(res, 'Invalid authorization header format. Use: Bearer <token>', [], 401);
            return;
        }
        const token = authHeader.split(' ')[1];
        if (!token) {
            (0, response_1.sendError)(res, 'Access token missing', [], 401);
            return;
        }
        // Verify token signature and claims
        const decoded = (0, jwt_1.verifyAccessToken)(token);
        // Check if user still exists in database
        const user = await User_1.default.findById(decoded.userId);
        if (!user) {
            (0, response_1.sendError)(res, 'User no longer exists', [], 401);
            return;
        }
        // Attach user to request object
        req.user = user;
        console.log(`🔓 Authenticated user: ${user.email}`);
        next();
    }
    catch (error) {
        console.log(`❌ Authentication failed: ${error.message}`);
        // Provide specific error messages
        let message = 'Authentication failed';
        let statusCode = 401;
        if (error.message.includes('expired')) {
            message = 'Access token has expired';
        }
        else if (error.message.includes('invalid')) {
            message = 'Invalid access token';
        }
        else if (error.message.includes('malformed')) {
            message = 'Malformed access token';
        }
        (0, response_1.sendError)(res, message, [], statusCode);
    }
};
exports.authenticate = authenticate;
//# sourceMappingURL=auth.middleware.js.map