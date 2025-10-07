const BaseRepository = require('../shared/generics/BaseRepository');
const { AppError } = require('../middleware/errorHandler');
const jwtUtils = require('../utils/jwtUtils');
const db = require('../models');
const User = db.user;

class UserService extends BaseRepository {
    constructor() {
        super(User);
    }

    /**
     * Đăng ký user mới
     */
    async register(userData) {
        try {
            const { username, email, password } = userData;

            // Kiểm tra user đã tồn tại
            const existingUser = await User.findOne({
                $or: [{ email }, { username }]
            });

            if (existingUser) {
                if (existingUser.email === email) {
                    throw new AppError('Email đã được sử dụng', 409);
                }
                if (existingUser.username === username) {
                    throw new AppError('Username đã được sử dụng', 409);
                }
            }

            // Tạo user mới
            const user = new User({
                username,
                email,
                password // Password sẽ được hash tự động trong pre-save middleware
            });

            const savedUser = await user.save();

            // Tạo tokens
            const tokens = jwtUtils.generateTokens(savedUser);

            // Lưu refresh token
            savedUser.refreshToken = tokens.refreshToken;
            await savedUser.save();

            // Return user info và tokens (không bao gồm password)
            return {
                user: savedUser.toJSON(),
                tokens
            };
        } catch (error) {
            throw error;
        }
    }

    /**
     * Đăng nhập
     */
    async login(credentials) {
        try {
            const { email, password } = credentials;

            // Tìm user theo email (bao gồm password để so sánh)
            const user = await User.findOne({ email }).select('+password');

            if (!user) {
                throw new AppError('Email hoặc password không đúng', 401);
            }

            // Kiểm tra tài khoản có active không
            if (!user.isActive) {
                throw new AppError('Tài khoản đã bị vô hiệu hóa', 401);
            }

            // So sánh password
            const isPasswordValid = await user.comparePassword(password);
            
            if (!isPasswordValid) {
                throw new AppError('Email hoặc password không đúng', 401);
            }

            // Cập nhật last login
            user.lastLogin = new Date();

            // Tạo tokens mới
            const tokens = jwtUtils.generateTokens(user);

            // Lưu refresh token
            user.refreshToken = tokens.refreshToken;
            await user.save();

            // Return user info và tokens
            return {
                user: user.toJSON(),
                tokens
            };
        } catch (error) {
            throw error;
        }
    }

    /**
     * Refresh access token
     */
    async refreshToken(refreshToken) {
        try {
            // Verify refresh token
            const decoded = jwtUtils.verifyRefreshToken(refreshToken);

            // Tìm user
            const user = await User.findById(decoded.id);
            
            if (!user) {
                throw new AppError('Người dùng không tồn tại', 401);
            }

            if (user.refreshToken !== refreshToken) {
                throw new AppError('Refresh token không hợp lệ', 401);
            }

            if (!user.isActive) {
                throw new AppError('Tài khoản đã bị vô hiệu hóa', 401);
            }

            // Tạo tokens mới
            const tokens = jwtUtils.generateTokens(user);

            // Cập nhật refresh token
            user.refreshToken = tokens.refreshToken;
            await user.save();

            return {
                user: user.toJSON(),
                tokens
            };
        } catch (error) {
            throw error;
        }
    }

    /**
     * Lấy thông tin profile của user hiện tại
     */
    async getProfile(userId) {
        try {
            const user = await User.findById(userId).select('-password -refreshToken');
            
            if (!user) {
                throw new AppError('Người dùng không tồn tại', 404);
            }

            return user.toJSON();
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new UserService();