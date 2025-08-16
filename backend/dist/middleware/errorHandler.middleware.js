"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleUnhandledRejection = exports.errorHandler = void 0;
const response_1 = require("../utils/response");
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;
    // Log error
    console.error(err);
    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        const message = 'Resource not found';
        error = { name: 'CastError', message, statusCode: 404 };
    }
    // Mongoose duplicate key
    if (err.code === 11000) {
        const message = 'Duplicate field value entered';
        error = { name: 'DuplicateError', message, statusCode: 400 };
    }
    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const message = Object.values(err).map((val) => val.message).join(', ');
        error = { name: 'ValidationError', message, statusCode: 400 };
    }
    (0, response_1.sendError)(res, error.message || 'Server Error', [], error.statusCode || 500);
};
exports.errorHandler = errorHandler;
// Handle unhandled promise rejections
const handleUnhandledRejection = () => {
    process.on('unhandledRejection', (err) => {
        console.log('UNHANDLED REJECTION! Shutting down...');
        console.log(err.name, err.message);
        process.exit(1);
    });
};
exports.handleUnhandledRejection = handleUnhandledRejection;
//# sourceMappingURL=errorHandler.middleware.js.map