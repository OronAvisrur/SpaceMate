"use strict";
// src/app.ts - Make sure this loads environment variables FIRST
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
// CRITICAL: Load environment variables BEFORE importing other modules
dotenv_1.default.config();
// Now import other modules
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const database_1 = __importDefault(require("./utils/database"));
const auth_route_1 = __importDefault(require("./routes/auth.route"));
const errorHandler_middleware_1 = require("./middleware/errorHandler.middleware");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5005;
// Verify environment variables are loaded
console.log('🔧 Environment check:');
console.log('PORT:', process.env.PORT || 'default 5005');
console.log('NODE_ENV:', process.env.NODE_ENV || 'default development');
console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);
console.log('JWT_REFRESH_SECRET exists:', !!process.env.JWT_REFRESH_SECRET);
console.log('MONGODB_URI exists:', !!process.env.MONGODB_URI);
// Connect to database
(0, database_1.default)();
// Security middleware
app.use((0, helmet_1.default)());
// CORS configuration
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
// Body parser middleware
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use((0, morgan_1.default)('dev'));
}
// Main health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'SpaceMate API is running!',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
        uptime: process.uptime(),
        version: '1.0.0'
    });
});
// API routes
app.use('/api/auth', auth_route_1.default);
// Handle 404 routes
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
        availableRoutes: [
            'GET /health',
            'POST /api/auth/register',
            'POST /api/auth/login',
            'GET /api/auth/profile',
            'POST /api/auth/refresh-token',
            'POST /api/auth/logout'
        ]
    });
});
// Error handling middleware (must be last)
app.use(errorHandler_middleware_1.errorHandler);
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    console.log(`🏥 Health check available at: http://localhost:${PORT}/health`);
    console.log(`🔐 Auth API available at: http://localhost:${PORT}/api/auth`);
});
exports.default = app;
//# sourceMappingURL=server.js.map