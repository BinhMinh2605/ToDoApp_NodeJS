/**
 * Enhanced Error Handling Middleware với JSON response thống nhất
 */

// Custom Error Class để định nghĩa lỗi chuẩn
class AppError extends Error {
    constructor(message, statusCode, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = true;
        this.details = details;
        
        Error.captureStackTrace(this, this.constructor);
    }
}

// 404 Not Found middleware
const notFound = (req, res, next) => {
    const error = new AppError(`🔍 Không tìm thấy endpoint: ${req.originalUrl}`, 404, {
        method: req.method,
        url: req.originalUrl,
        timestamp: new Date().toISOString()
    });
    next(error);
};

// Global error handler middleware với JSON response thống nhất
const errorHandler = (error, req, res, next) => {
    let statusCode = error.statusCode || 500;
    let message = error.message || 'Lỗi máy chủ nội bộ';
    let details = error.details || null;

    // Mongoose validation errors
    if (error.name === 'ValidationError') {
        statusCode = 400;
        message = 'Dữ liệu không hợp lệ';
        details = Object.values(error.errors).map(err => ({
            field: err.path,
            message: err.message,
            value: err.value
        }));
    }

    // Mongoose duplicate key error
    if (error.code === 11000) {
        statusCode = 400;
        const field = Object.keys(error.keyValue)[0];
        const value = error.keyValue[field];
        message = 'Dữ liệu đã tồn tại';
        details = [{
            field,
            message: `${field} '${value}' đã được sử dụng`,
            value
        }];
    }

    // Mongoose Cast Error (Invalid ObjectId)
    if (error.name === 'CastError') {
        statusCode = 400;
        message = 'ID không hợp lệ';
        details = [{
            field: error.path,
            message: `${error.value} không phải là ID hợp lệ`,
            value: error.value
        }];
    }

    // JWT errors
    if (error.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Token không hợp lệ';
        details = [{
            field: 'token',
            message: 'JWT token không hợp lệ hoặc đã hết hạn'
        }];
    }

    if (error.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token đã hết hạn';
        details = [{
            field: 'token',
            message: 'JWT token đã hết hạn, vui lòng đăng nhập lại'
        }];
    }

    // Multer errors (file upload)
    if (error.code === 'LIMIT_FILE_SIZE') {
        statusCode = 400;
        message = 'File quá lớn';
        details = [{
            field: 'file',
            message: 'Kích thước file vượt quá giới hạn cho phép'
        }];
    }

    // Database connection errors
    if (error.name === 'MongoNetworkError' || error.name === 'MongooseServerSelectionError') {
        statusCode = 503;
        message = 'Không thể kết nối database';
        details = [{
            message: 'Dịch vụ database tạm thời không khả dụng'
        }];
    }

    // Log error details trong development
    if (process.env.NODE_ENV === 'development') {
        console.error('❌ Error Details:', {
            message: error.message,
            stack: error.stack,
            url: req.originalUrl,
            method: req.method,
            timestamp: new Date().toISOString()
        });
    }

    // JSON response thống nhất
    const response = {
        success: false,
        statusCode,
        message,
        timestamp: new Date().toISOString(),
        path: req.originalUrl,
        method: req.method
    };

    // Thêm details nếu có
    if (details) {
        response.details = details;
    }

    // Thêm stack trace trong development
    if (process.env.NODE_ENV === 'development') {
        response.stack = error.stack;
    }

    res.status(statusCode).json(response);
};

// Async error wrapper - để catch lỗi trong async functions
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

// Setup error handling middleware
const setupErrorHandling = (app) => {
    // 404 handler - must be after all routes
    app.use(notFound);
    
    // Global error handler - must be last
    app.use(errorHandler);
};

module.exports = {
    AppError,
    setupErrorHandling,
    notFound,
    errorHandler,
    asyncHandler
};