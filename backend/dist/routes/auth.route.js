"use strict";
// src/routes/auth.ts - Auth routes with health check
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const validation_middleware_1 = require("../middleware/validation.middleware");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// 🏥 Health check route (public)
router.get('/health', auth_controller_1.healthCheck);
// Public routes
router.post('/register', (0, validation_middleware_1.validate)(validation_middleware_1.registerSchema), auth_controller_1.register);
router.post('/login', (0, validation_middleware_1.validate)(validation_middleware_1.loginSchema), auth_controller_1.login);
router.post('/refresh-token', auth_controller_1.refreshToken);
// Protected routes (require authentication)
router.get('/profile', auth_middleware_1.authenticate, auth_controller_1.getProfile);
router.post('/logout', auth_middleware_1.authenticate, auth_controller_1.logout);
exports.default = router;
//# sourceMappingURL=auth.route.js.map