"use strict";
// src/controllers/authController.ts - Fixed Health Check
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.refreshToken = exports.getProfile = exports.login = exports.register = exports.healthCheck = void 0;
const User_1 = __importDefault(require("../models/User"));
const mongoose_1 = __importDefault(require("mongoose")); // Add this import
const jwt_1 = require("../utils/jwt");
const response_1 = require("../utils/response");
// 🏥 HEALTH CHECK ENDPOINT - FIXED VERSION
const healthCheck = async (req, res, next) => {
    try {
        // Check database connection using mongoose
        let dbStatus = 'disconnected';
        try {
            // Simple way to check if mongoose is connected
            if (mongoose_1.default.connection.readyState === 1) {
                // Try a simple database operation
                await User_1.default.findOne().limit(1);
                dbStatus = 'connected';
            }
        }
        catch (dbError) {
            console.log('Database check failed:', dbError);
            dbStatus = 'disconnected';
        }
        const healthData = {
            status: dbStatus === 'connected' ? 'healthy' : 'unhealthy',
            timestamp: new Date().toISOString(),
            environment: process.env.NODE_ENV || 'development',
            uptime: Math.round(process.uptime()),
            memory: {
                used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
                total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
            },
            database: dbStatus,
            version: '1.0.0',
            mongooseState: mongoose_1.default.connection.readyState === 1 ? 'connected' : 'disconnected'
        };
        console.log('🏥 Health check requested - Database:', dbStatus);
        if (dbStatus === 'connected') {
            (0, response_1.sendSuccess)(res, 'Server is running healthy!', healthData);
        }
        else {
            (0, response_1.sendError)(res, 'Server health check failed - Database disconnected', [], 503);
        }
    }
    catch (error) {
        console.error('❌ Health check failed:', error);
        const healthData = {
            status: 'unhealthy',
            timestamp: new Date().toISOString(),
            environment: process.env.NODE_ENV || 'development',
            uptime: Math.round(process.uptime()),
            database: 'error',
            error: 'Health check failed',
            mongooseState: 'unknown'
        };
        (0, response_1.sendError)(res, 'Server health check failed', [healthData], 500);
    }
};
exports.healthCheck = healthCheck;
const register = async (req, res, next) => {
    try {
        const { email, password, firstName, lastName, dateOfBirth } = req.body;
        // Check if user already exists
        const existingUser = await User_1.default.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            (0, response_1.sendError)(res, 'User already exists with this email', [], 409);
            return;
        }
        // Create new user
        const user = new User_1.default({
            email: email.toLowerCase(),
            password,
            firstName,
            lastName,
            dateOfBirth: new Date(dateOfBirth),
        });
        await user.save();
        // Generate tokens - Fix: Use (user as any) to avoid TypeScript issues
        const tokens = (0, jwt_1.generateTokens)({
            userId: user._id.toString(),
            email: user.email,
        });
        // Prepare user response - Fix: Use (user as any) for _id and type assertion
        const userResponse = {
            id: user._id.toString(),
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            isVerified: user.isVerified || false,
            createdAt: user.createdAt,
        };
        console.log(`✅ User registered: ${user.email}`);
        (0, response_1.sendSuccess)(res, 'User registered successfully', {
            user: userResponse,
            tokens,
        }, 201);
    }
    catch (error) {
        console.error('❌ Registration error:', error);
        next(error);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        // Find user and include password field (important: +password to override select: false)
        const user = await User_1.default.findOne({ email: email.toLowerCase() }).select('+password');
        if (!user) {
            console.log(`❌ Login failed - user not found: ${email}`);
            (0, response_1.sendError)(res, 'Invalid email or password', [], 401);
            return;
        }
        // Check if password exists (TypeScript safety)
        if (!user.password) {
            console.log(`❌ Login failed - no password for user: ${email}`);
            (0, response_1.sendError)(res, 'Invalid email or password', [], 401);
            return;
        }
        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            console.log(`❌ Login failed - invalid password for: ${email}`);
            (0, response_1.sendError)(res, 'Invalid email or password', [], 401);
            return;
        }
        // Generate tokens - Fix: Use (user as any) to avoid TypeScript issues
        const tokens = (0, jwt_1.generateTokens)({
            userId: user._id.toString(),
            email: user.email,
        });
        // Prepare user response - Fix: Use (user as any) for _id and type assertion
        const userResponse = {
            id: user._id.toString(),
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            isVerified: user.isVerified || false,
            createdAt: user.createdAt,
        };
        console.log(`✅ User logged in: ${user.email}`);
        (0, response_1.sendSuccess)(res, 'Login successful', {
            user: userResponse,
            tokens,
        });
    }
    catch (error) {
        console.error('❌ Login error:', error);
        next(error);
    }
};
exports.login = login;
const getProfile = async (req, res, next) => {
    try {
        const user = req.user; // Set by auth middleware
        if (!user) {
            (0, response_1.sendError)(res, 'User not found in request', [], 401);
            return;
        }
        // Fix: Use (user as any) to avoid TypeScript issues
        const userResponse = {
            id: user._id.toString(),
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            isVerified: user.isVerified || false,
            createdAt: user.createdAt,
        };
        (0, response_1.sendSuccess)(res, 'Profile retrieved successfully', { user: userResponse });
    }
    catch (error) {
        console.error('❌ Get profile error:', error);
        next(error);
    }
};
exports.getProfile = getProfile;
const refreshToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            (0, response_1.sendError)(res, 'Refresh token required', [], 400);
            return;
        }
        // Verify refresh token
        const decoded = (0, jwt_1.verifyRefreshToken)(refreshToken);
        // Check if user still exists
        const user = await User_1.default.findById(decoded.userId);
        if (!user) {
            (0, response_1.sendError)(res, 'User no longer exists', [], 401);
            return;
        }
        // Generate new tokens - Fix: Use (user as any) to avoid TypeScript issues
        const tokens = (0, jwt_1.generateTokens)({
            userId: user._id.toString(),
            email: user.email,
        });
        console.log(`✅ Tokens refreshed for: ${user.email}`);
        (0, response_1.sendSuccess)(res, 'Tokens refreshed successfully', { tokens });
    }
    catch (error) {
        console.error('❌ Token refresh error:', error);
        (0, response_1.sendError)(res, error.message || 'Invalid refresh token', [], 401);
    }
};
exports.refreshToken = refreshToken;
// Optional: Add logout function (for token blacklisting if you implement it later)
const logout = async (req, res, next) => {
    try {
        const user = req.user;
        // Since tokens don't expire, we just acknowledge the logout
        // In the future, you could implement token blacklisting here
        console.log(`✅ User logged out: ${user?.email || 'unknown'}`);
        (0, response_1.sendSuccess)(res, 'Logout successful', {
            message: 'Please remove tokens from client storage'
        });
    }
    catch (error) {
        console.error('❌ Logout error:', error);
        next(error);
    }
};
exports.logout = logout;
//# sourceMappingURL=auth.controller.js.map