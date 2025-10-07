const jwtUtils = require('../utils/jwtUtils');
const { AppError } = require('./errorHandler');
const db = require('../models');
const User = db.user;

/**
 * Middleware xác thực JWT token
 */
const authenticate = async (req, res, next) => {
    try {
        // Lấy token từ header
        const authHeader = req.headers.authorization;
        const token = jwtUtils.extractTokenFromHeader(authHeader);

        // Verify token
        const decoded = jwtUtils.verifyAccessToken(token);

        // Tìm user trong database
        const user = await User.findById(decoded.id).select('-password -refreshToken');
        
        if (!user) {
            throw new AppError('Người dùng không tồn tại', 401);
        }

        if (!user.isActive) {
            throw new AppError('Tài khoản đã bị vô hiệu hóa', 401);
        }

        // Attach user và decoded info vào request
        req.user = user;
        req.token = decoded;

        next();
    } catch (error) {
        next(error);
    }
};

/**
 * Middleware kiểm tra quyền admin
 */
const requireAdmin = (req, res, next) => {
    try {
        if (!req.user) {
            throw new AppError('Chưa xác thực', 401);
        }

        if (req.user.role !== 'admin') {
            throw new AppError('Yêu cầu quyền admin', 403);
        }

        next();
    } catch (error) {
        next(error);
    }
};

/**
 * Middleware kiểm tra user có phải chính chủ hay admin
 */
const requireOwnerOrAdmin = (paramName = 'userId') => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                throw new AppError('Chưa xác thực', 401);
            }

            const resourceUserId = req.params[paramName];
            const currentUserId = req.user._id.toString();

            // Cho phép nếu là admin hoặc chính chủ resource
            if (req.user.role === 'admin' || currentUserId === resourceUserId) {
                return next();
            }

            throw new AppError('Không có quyền truy cập resource này', 403);
        } catch (error) {
            next(error);
        }
    };
};

/**
 * Middleware optional authentication (không bắt buộc đăng nhập)
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader) {
            return next(); // Không có token, tiếp tục mà không set req.user
        }

        const token = jwtUtils.extractTokenFromHeader(authHeader);
        const decoded = jwtUtils.verifyAccessToken(token);
        const user = await User.findById(decoded.id).select('-password -refreshToken');

        if (user && user.isActive) {
            req.user = user;
            req.token = decoded;
        }

        next();
    } catch (error) {
        // Nếu token không hợp lệ, vẫn tiếp tục mà không set req.user
        next();
    }
};

module.exports = {
    authenticate,
    requireAdmin,
    requireOwnerOrAdmin,
    optionalAuth
};