const BaseController = require('../shared/generics/BaseController');
const todoService = require('../services/todoService');
const ApiResponse = require('../shared/generics/ApiResponse');
const { AppError } = require('../middleware/errorHandler');

class TodoController extends BaseController {
    constructor() {
        super(todoService);
    }

    // === TỰ ĐỘNG CÓ TỪ BASE CONTROLLER ===
    // create(req, res) - POST /todos
    // findAll(req, res) - GET /todos
    // findById(req, res) - GET /todos/:id
    // updateById(req, res) - PUT /todos/:id
    // deleteById(req, res) - DELETE /todos/:id

    // === METHODS ĐẶC BIỆT CHO TODO ===

    // GET /todos với filter và sort nâng cao
    async findAll(req, res) {
        const {
            page = 1,
            limit = 10,
            sort = 'createdAt',
            order = 'desc',
            search,
            status,
            priority,
            userId,
            dueDateFrom,
            dueDateTo,
            overdue,
            completed,
            hasDescription
        } = req.query;

        // Build filter object
        const filter = {};
        
        if (status) filter.status = status;
        if (priority) filter.priority = priority;
        if (userId) filter.userId = userId;
        if (completed !== undefined) {
            filter.status = completed === 'true' ? 'completed' : { $ne: 'completed' };
        }
        if (hasDescription !== undefined) {
            filter.description = hasDescription === 'true' 
                ? { $exists: true, $ne: '' } 
                : { $in: [null, ''] };
        }

        // Search trong title và description
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // Filter theo due date
        if (dueDateFrom || dueDateTo) {
            filter.dueDate = {};
            if (dueDateFrom) filter.dueDate.$gte = new Date(dueDateFrom);
            if (dueDateTo) filter.dueDate.$lte = new Date(dueDateTo);
        }

        // Filter overdue todos
        if (overdue === 'true') {
            filter.dueDate = { $lt: new Date() };
            filter.status = { $ne: 'completed' };
        }

        // Build sort object
        const sortObj = {};
        sortObj[sort] = order === 'asc' ? 1 : -1;

        const options = {
            page: parseInt(page),
            limit: parseInt(limit),
            sort: sortObj
        };

        const result = await this.service.findAllWithOptions(filter, options);
        
        return ApiResponse.paginated(
            result.data,
            {
                page: result.page,
                limit: result.limit,
                total: result.total
            },
            'Lấy danh sách todos thành công'
        ).send(res);
    }

    // GET /todos/user/:userId
    async getTodosByUser(req, res) {
        const { userId } = req.params;
        const { status, priority, page = 1, limit = 10, sort, fields } = req.query;
        
        const options = {
            page: parseInt(page),
            limit: parseInt(limit),
            sort: sort ? JSON.parse(sort) : { createdAt: -1 },
            fields: fields ? fields.split(',').join(' ') : null
        };
        
        const result = await this.service.getTodosByUser(userId, status, priority, options);
        
        if (!result.data || result.data.length === 0) {
            return ApiResponse.notFound('Không tìm thấy todo nào cho user này').send(res);
        }
        
        return ApiResponse.success(result.data, 'Lấy todos của user thành công').send(res);
    }

    // PATCH /todos/:id/status
    async updateStatus(req, res) {
        const { id } = req.params;
        const { status } = req.body;
        
        const result = await this.service.updateStatus(id, status);
        
        if (!result.success) {
            throw new AppError(result.message, 404);
        }
        
        return ApiResponse.updated(result.data, 'Cập nhật trạng thái thành công').send(res);
    }

    // GET /todos/stats/summary
    async getStats(req, res) {
        const { userId } = req.query;
        const result = await this.service.getStats(userId);
        return ApiResponse.success(result, 'Lấy thống kê thành công').send(res);
    }

    // GET /todos/overdue
    async getOverdueTodos(req, res) {
        const { userId } = req.query;
        const result = await this.service.getOverdueTodos(userId);
        return ApiResponse.success(result, 'Lấy danh sách todos quá hạn thành công').send(res);
    }

    // GET /todos/due-soon
    async getDueSoonTodos(req, res) {
        const { userId, days } = req.query;
        const daysNum = days ? parseInt(days) : 7;
        const result = await this.service.getDueSoonTodos(userId, daysNum);
        return ApiResponse.success(result, 'Lấy danh sách todos sắp đến hạn thành công').send(res);
    }
}

module.exports = new TodoController();