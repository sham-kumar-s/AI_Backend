import { AppError } from "../utils/errors.js";
import { env } from "../config/environment.js";
export const errorHandler = (err, _req, res, _next) => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            status: "error",
            statusCode: err.statusCode,
            message: err.message,
            ...(env.isDevelopment && { stack: err.stack }),
        });
        return;
    }
    // Unhandled errors
    const statusCode = 500;
    const message = env.isDevelopment ? err.message : "Internal server error";
    console.error("❌ Unhandled error:", err);
    res.status(statusCode).json({
        status: "error",
        statusCode,
        message,
        ...(env.isDevelopment && { stack: err.stack }),
    });
};
export const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
//# sourceMappingURL=errorHandler.js.map