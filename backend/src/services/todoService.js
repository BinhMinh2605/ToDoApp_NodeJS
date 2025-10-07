const BaseRepository = require('../shared/generics/BaseRepository');
const ApiResponse = require('../shared/generics/ApiResponse');
const db = require('../models');
const Todo = db.todo;

class TodoService extends BaseRepository {
    constructor() {
        super(Todo); // Truyền Todo model vào BaseRepository
    }

    // TodoService kế thừa tất cả methods từ BaseRepository:
    // - create(data)
    // - findById(id)
    // - findAll(query, options)
    // - updateById(id, data)
    // - deleteById(id)

    // Định nghĩa các fields có thể search cho Todo
    getSearchFields() {
        return ['title', 'description'];
    }

    // Enhanced findAll với filter và sort nâng cao
    async findAllWithOptions(filter = {}, options = {}) {
        try {
            const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
            
            // Build aggregation pipeline
            const pipeline = [
                // Match filter
                { $match: filter },
                
                // Add computed fields
                {
                    $addFields: {
                        isOverdue: {
                            $and: [
                                { $ne: ['$status', 'completed'] },
                                { $lt: ['$dueDate', new Date()] },
                                { $ne: ['$dueDate', null] }
                            ]
                        },
                        priorityOrder: {
                            $switch: {
                                branches: [
                                    { case: { $eq: ['$priority', 'high'] }, then: 3 },
                                    { case: { $eq: ['$priority', 'medium'] }, then: 2 },
                                    { case: { $eq: ['$priority', 'low'] }, then: 1 }
                                ],
                                default: 0
                            }
                        }
                    }
                },
                
                // Sort
                { $sort: sort },
                
                // Facet for pagination
                {
                    $facet: {
                        data: [
                            { $skip: (page - 1) * limit },
                            { $limit: limit }
                        ],
                        total: [
                            { $count: 'count' }
                        ]
                    }
                }
            ];

            const result = await this.model.aggregate(pipeline);
            const data = result[0].data;
            const total = result[0].total[0]?.count || 0;

            return {
                data,
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            };
        } catch (error) {
            throw error;
        }
    }

    // Lấy todos theo userId
    async getTodosByUser(userId, status = null, priority = null, options = {}) {
        try {
            let query = { userId: userId };
            
            if (status) {
                query.status = status;
            }
            
            if (priority) {
                query.priority = priority;
            }
            
            const result = await this.findAll(query, options);
            return result;
        } catch (error) {
            return ApiResponse.error('Lấy todos của user thất bại: ' + error.message);
        }
    }

    // Cập nhật status của todo
    async updateStatus(todoId, status) {
        try {
            const validStatuses = ['pending', 'in-progress', 'completed'];
            
            if (!validStatuses.includes(status)) {
                return ApiResponse.badRequest('Status không hợp lệ');
            }
            
            const updatedTodo = await this.updateById(todoId, { 
                status: status,
                updatedAt: new Date()
            });
            
            return updatedTodo;
        } catch (error) {
            return ApiResponse.error('Cập nhật status thất bại: ' + error.message);
        }
    }

    // Thống kê todos với filter nâng cao
    async getStats(userId = null) {
        try {
            let matchStage = {};
            if (userId) {
                matchStage.userId = userId;
            }
            
            const pipeline = [
                { $match: matchStage },
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        pending: {
                            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                        },
                        inProgress: {
                            $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] }
                        },
                        completed: {
                            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                        },
                        lowPriority: {
                            $sum: { $cond: [{ $eq: ['$priority', 'low'] }, 1, 0] }
                        },
                        mediumPriority: {
                            $sum: { $cond: [{ $eq: ['$priority', 'medium'] }, 1, 0] }
                        },
                        highPriority: {
                            $sum: { $cond: [{ $eq: ['$priority', 'high'] }, 1, 0] }
                        },
                        overdue: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $ne: ['$status', 'completed'] },
                                            { $lt: ['$dueDate', new Date()] },
                                            { $ne: ['$dueDate', null] }
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },
                        dueSoon: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $ne: ['$status', 'completed'] },
                                            { $gte: ['$dueDate', new Date()] },
                                            { $lte: ['$dueDate', new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)] }
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                }
            ];

            const result = await this.model.aggregate(pipeline);
            const stats = result[0] || {
                total: 0,
                pending: 0,
                inProgress: 0,
                completed: 0,
                lowPriority: 0,
                mediumPriority: 0,
                highPriority: 0,
                overdue: 0,
                dueSoon: 0
            };

            // Remove _id field
            delete stats._id;

            return stats;
        } catch (error) {
            throw error;
        }
    }

    // Lấy todos overdue
    async getOverdueTodos(userId = null) {
        try {
            let query = {
                status: { $ne: 'completed' },
                dueDate: { $lt: new Date(), $ne: null }
            };
            
            if (userId) {
                query.userId = userId;
            }

            const overdueTodos = await this.model.find(query)
                .sort({ dueDate: 1 })
                .populate('userId', 'username email');

            return overdueTodos;
        } catch (error) {
            throw error;
        }
    }

    // Lấy todos sắp đến hạn (trong 7 ngày tới)
    async getDueSoonTodos(userId = null, days = 7) {
        try {
            const now = new Date();
            const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
            
            let query = {
                status: { $ne: 'completed' },
                dueDate: {
                    $gte: now,
                    $lte: futureDate,
                    $ne: null
                }
            };
            
            if (userId) {
                query.userId = userId;
            }

            const dueSoonTodos = await this.model.find(query)
                .sort({ dueDate: 1 })
                .populate('userId', 'username email');

            return dueSoonTodos;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new TodoService();