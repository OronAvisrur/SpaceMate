"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
// User registration schema
exports.registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z
            .string()
            .email('Invalid email format')
            .min(1, 'Email is required'),
        password: zod_1.z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 'Password must contain uppercase, lowercase, number and special character'),
        firstName: zod_1.z
            .string()
            .min(2, 'First name must be at least 2 characters')
            .max(50, 'First name cannot exceed 50 characters')
            .regex(/^[a-zA-Z\s]+$/, 'First name can only contain letters'),
        lastName: zod_1.z
            .string()
            .min(2, 'Last name must be at least 2 characters')
            .max(50, 'Last name cannot exceed 50 characters')
            .regex(/^[a-zA-Z\s]+$/, 'Last name can only contain letters'),
        dateOfBirth: zod_1.z
            .string()
            .refine((date) => {
            const birthDate = new Date(date);
            const today = new Date();
            const age = today.getFullYear() - birthDate.getFullYear();
            return age >= 18 && age <= 100;
        }, 'Must be between 18 and 100 years old')
    })
});
// User login schema
exports.loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z
            .string()
            .email('Invalid email format')
            .min(1, 'Email is required'),
        password: zod_1.z
            .string()
            .min(1, 'Password is required')
    })
});
// Validation middleware 
const validate = (schema) => {
    return (req, res, next) => {
        try {
            // Use synchronous parsing instead of async
            schema.parse({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                const errorMessages = error.errors.map((issue) => ({
                    field: issue.path.join('.'),
                    message: issue.message,
                }));
                res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    errors: errorMessages,
                });
                return; // ← Add return to prevent calling next()
            }
            next(error);
        }
    };
};
exports.validate = validate;
//# sourceMappingURL=validation.middleware.js.map