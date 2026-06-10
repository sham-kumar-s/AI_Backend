export class AppError extends Error {
    constructor(statusCode, message, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Object.setPrototypeOf(this, AppError.prototype);
    }
}
export class ValidationError extends AppError {
    constructor(message) {
        super(400, message, true);
        Object.setPrototypeOf(this, ValidationError.prototype);
    }
}
export class NotFoundError extends AppError {
    constructor(message = "Resource not found") {
        super(404, message, true);
        Object.setPrototypeOf(this, NotFoundError.prototype);
    }
}
export class ServerError extends AppError {
    constructor(message = "Internal server error") {
        super(500, message, true);
        Object.setPrototypeOf(this, ServerError.prototype);
    }
}
//# sourceMappingURL=errors.js.map