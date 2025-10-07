const jwt = require('jsonwebtoken');
const { AppError } = require('../middleware/errorHandler');

class JWTUtils {
    constructor() {
        this.JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
        this.JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';
        this.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key';
        this.JWT_REFRESH_EXPIRE = process.env.JWT_REFRESH_EXPIRE || '30d';
    }

    /**
     * Tạo Access Token
     */
    generateAccessToken(payload) {
        try {
            return jwt.sign(payload, this.JWT_SECRET, {
                expiresIn: this.JWT_EXPIRE,
                issuer: 'todoapp',
                audience: 'todoapp-users'
            });
        } catch (error) {
            throw new AppError('Không thể tạo access token', 500);
        }
    }

    /**
     * Tạo Refresh Token
     */
    generateRefreshToken(payload) {
        try {
            return jwt.sign(payload, this.JWT_REFRESH_SECRET, {
                expiresIn: this.JWT_REFRESH_EXPIRE,
                issuer: 'todoapp',
                audience: 'todoapp-users'
            });
        } catch (error) {
            throw new AppError('Không thể tạo refresh token', 500);
        }
    }

    /**
     * Tạo cả Access và Refresh token
     */
    generateTokens(user) {
        const payload = {
            id: user._id || user.id,
            username: user.username,
            email: user.email,
            role: user.role
        };

        const accessToken = this.generateAccessToken(payload);
        const refreshToken = this.generateRefreshToken({ id: payload.id });

        return {
            accessToken,
            refreshToken,
            expiresIn: this.JWT_EXPIRE
        };
    }

    /**
     * Verify Access Token
     */
    verifyAccessToken(token) {
        try {
            return jwt.verify(token, this.JWT_SECRET, {
                issuer: 'todoapp',
                audience: 'todoapp-users'
            });
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                throw new AppError('Access token đã hết hạn', 401);
            }
            if (error.name === 'JsonWebTokenError') {
                throw new AppError('Access token không hợp lệ', 401);
            }
            throw new AppError('Lỗi xác thực token', 401);
        }
    }

    /**
     * Verify Refresh Token
     */
    verifyRefreshToken(token) {
        try {
            return jwt.verify(token, this.JWT_REFRESH_SECRET, {
                issuer: 'todoapp',
                audience: 'todoapp-users'
            });
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                throw new AppError('Refresh token đã hết hạn', 401);
            }
            if (error.name === 'JsonWebTokenError') {
                throw new AppError('Refresh token không hợp lệ', 401);
            }
            throw new AppError('Lỗi xác thực refresh token', 401);
        }
    }

    /**
     * Extract token từ Authorization header
     */
    extractTokenFromHeader(authHeader) {
        if (!authHeader) {
            throw new AppError('Thiếu Authorization header', 401);
        }

        if (!authHeader.startsWith('Bearer ')) {
            throw new AppError('Authorization header phải bắt đầu bằng Bearer', 401);
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        
        if (!token) {
            throw new AppError('Token không được cung cấp', 401);
        }

        return token;
    }

    /**
     * Decode token không verify (để lấy thông tin)
     */
    decodeToken(token) {
        try {
            return jwt.decode(token);
        } catch (error) {
            throw new AppError('Không thể decode token', 400);
        }
    }

    /**
     * Kiểm tra token có sắp hết hạn không (trong 5 phút tới)
     */
    isTokenExpiringSoon(token) {
        try {
            const decoded = this.decodeToken(token);
            const now = Math.floor(Date.now() / 1000);
            const timeUntilExpiry = decoded.exp - now;
            
            // Token sẽ hết hạn trong 5 phút tới
            return timeUntilExpiry < 300; // 5 minutes = 300 seconds
        } catch (error) {
            return true; // Nếu có lỗi, coi như sắp hết hạn
        }
    }

    /**
     * Tạo token cho reset password
     */
    generateResetPasswordToken(userId) {
        try {
            return jwt.sign(
                { id: userId, type: 'reset-password' },
                this.JWT_SECRET,
                { expiresIn: '1h' } // Reset token chỉ có hiệu lực 1 giờ
            );
        } catch (error) {
            throw new AppError('Không thể tạo reset password token', 500);
        }
    }

    /**
     * Verify reset password token
     */
    verifyResetPasswordToken(token) {
        try {
            const decoded = jwt.verify(token, this.JWT_SECRET);
            
            if (decoded.type !== 'reset-password') {
                throw new AppError('Token không hợp lệ cho reset password', 400);
            }

            return decoded;
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                throw new AppError('Reset password token đã hết hạn', 400);
            }
            if (error.name === 'JsonWebTokenError') {
                throw new AppError('Reset password token không hợp lệ', 400);
            }
            throw error;
        }
    }
}

module.exports = new JWTUtils();