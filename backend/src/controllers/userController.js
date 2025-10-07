const BaseController = require('../shared/generics/BaseController');
const ApiResponse = require('../shared/generics/ApiResponse');
const userService = require('../services/userService');

class UserController extends BaseController {
    constructor() {
        super(userService);
    }

    /**
     * POST /api/auth/register - Đăng ký
     */
    async register(req, res) {
        const result = await this.service.register(req.body);
        
        return ApiResponse.created(result, 'Đăng ký thành công').send(res);
    }

    /**
     * POST /api/auth/login - Đăng nhập
     */
    async login(req, res) {
        const result = await this.service.login(req.body);
        
        return ApiResponse.success(result, 'Đăng nhập thành công').send(res);
    }

    /**
     * POST /api/auth/refresh - Refresh token
     */
    async refreshToken(req, res) {
        const { refreshToken } = req.body;
        const result = await this.service.refreshToken(refreshToken);
        
        return ApiResponse.success(result, 'Làm mới token thành công').send(res);
    }

    /**
     * GET /api/auth/me - Lấy thông tin profile
     */
    async getProfile(req, res) {
        const user = await this.service.getProfile(req.user._id);
        
        return ApiResponse.success(user, 'Lấy thông tin profile thành công').send(res);
    }
}

module.exports = new UserController();