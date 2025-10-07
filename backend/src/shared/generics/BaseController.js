const ApiResponse = require('./ApiResponse');

class BaseController {
    constructor(service) {
        this.service = service;
    }

    // Generic response handler
    handleResponse(res, result) {
        return res.status(result.statusCode).json(result);
    }

    // Generic error handler
    handleError(res, error, message = 'Internal server error') {
        console.error(error);
        const response = ApiResponse.error(message, 500);
        return res.status(500).json(response);
    }

    // Generic CRUD operations
    async create(req, res) {
        try {
            const result = await this.service.create(req.body);
            return this.handleResponse(res, result);
        } catch (error) {
            return this.handleError(res, error);
        }
    }

    async findAll(req, res) {
        try {
            // Tách các params đặc biệt ra khỏi query
            const { page, limit, sort, search, fields, ...queryParams } = req.query;
            
            // Tạo options
            const options = { 
                page: page ? parseInt(page) : 1, 
                limit: limit ? parseInt(limit) : 10, 
                sort: sort ? JSON.parse(sort) : { createdAt: -1 },
                fields: fields // Thêm hỗ trợ select fields
            };
            
            // Tạo query object
            let query = { ...queryParams };
            
            // Hỗ trợ search chung cho tất cả models
            if (search && this.service.getSearchFields) {
                const searchFields = this.service.getSearchFields();
                query.$or = searchFields.map(field => ({
                    [field]: { $regex: search, $options: 'i' }
                }));
            }
            
            const result = await this.service.findAll(query, options);
            return this.handleResponse(res, result);
        } catch (error) {
            return this.handleError(res, error);
        }
    }

    async findById(req, res) {
        try {
            const result = await this.service.findById(req.params.id);
            return this.handleResponse(res, result);
        } catch (error) {
            return this.handleError(res, error);
        }
    }

    async updateById(req, res) {
        try {
            const result = await this.service.updateById(req.params.id, req.body);
            return this.handleResponse(res, result);
        } catch (error) {
            return this.handleError(res, error);
        }
    }

    async deleteById(req, res) {
        try {
            const result = await this.service.deleteById(req.params.id);
            return this.handleResponse(res, result);
        } catch (error) {
            return this.handleError(res, error);
        }
    }
}

module.exports = BaseController;