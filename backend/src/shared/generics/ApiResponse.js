/**
 * Enhanced ApiResponse class với format JSON thống nhất
 */
class ApiResponse {
    constructor(success = false, message = '', data = null, statusCode = 200, details = null) {
        this.success = success;
        this.statusCode = statusCode;
        this.message = message;
        this.timestamp = new Date().toISOString();
        
        if (data !== null && data !== undefined) {
            this.data = data;
        }
        
        if (details) {
            this.details = details;
        }
    }

    static success(data = null, message = 'Thành công') {
        return new ApiResponse(true, message, data, 200);
    }

    static created(data = null, message = 'Tạo mới thành công') {
        return new ApiResponse(true, message, data, 201);
    }

    static updated(data = null, message = 'Cập nhật thành công') {
        return new ApiResponse(true, message, data, 200);
    }

    static deleted(message = 'Xóa thành công') {
        return new ApiResponse(true, message, null, 200);
    }

    // Error responses
    static error(message = 'Lỗi máy chủ', statusCode = 500, details = null) {
        return new ApiResponse(false, message, null, statusCode, details);
    }

    static badRequest(message = 'Dữ liệu không hợp lệ', details = null) {
        return new ApiResponse(false, message, null, 400, details);
    }

    static unauthorized(message = 'Không có quyền truy cập', details = null) {
        return new ApiResponse(false, message, null, 401, details);
    }

    static forbidden(message = 'Bị cấm truy cập', details = null) {
        return new ApiResponse(false, message, null, 403, details);
    }

    static notFound(message = 'Không tìm thấy', details = null) {
        return new ApiResponse(false, message, null, 404, details);
    }

    static conflict(message = 'Xung đột dữ liệu', details = null) {
        return new ApiResponse(false, message, null, 409, details);
    }

    static unprocessableEntity(message = 'Dữ liệu không thể xử lý', details = null) {
        return new ApiResponse(false, message, null, 422, details);
    }

    static tooManyRequests(message = 'Quá nhiều yêu cầu', details = null) {
        return new ApiResponse(false, message, null, 429, details);
    }

    static internalServerError(message = 'Lỗi máy chủ nội bộ', details = null) {
        return new ApiResponse(false, message, null, 500, details);
    }

    static serviceUnavailable(message = 'Dịch vụ không khả dụng', details = null) {
        return new ApiResponse(false, message, null, 503, details);
    }

    // Pagination response
    static paginated(data, pagination, message = 'Thành công') {
        return new ApiResponse(true, message, {
            items: data,
            pagination: {
                page: pagination.page,
                limit: pagination.limit,
                total: pagination.total,
                totalPages: Math.ceil(pagination.total / pagination.limit),
                hasNext: pagination.page < Math.ceil(pagination.total / pagination.limit),
                hasPrev: pagination.page > 1
            }
        }, 200);
    }

    // Validation error response
    static validationError(details, message = 'Dữ liệu không hợp lệ') {
        return new ApiResponse(false, message, null, 400, details);
    }

    // Send response helper
    send(res) {
        return res.status(this.statusCode).json(this);
    }
}

module.exports = ApiResponse;