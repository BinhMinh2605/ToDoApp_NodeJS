const express = require('express');
const router = express.Router();
const todoController = require('../controllers/todoController');
const { validate, validateObjectId, schemas } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticate, optionalAuth } = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     Todo:
 *       type: object
 *       required:
 *         - title
 *         - userId
 *       properties:
 *         _id:
 *           type: string
 *           description: Todo ID
 *         title:
 *           type: string
 *           description: Todo title
 *         description:
 *           type: string
 *           description: Todo description
 *         status:
 *           type: string
 *           enum: [pending, in-progress, completed]
 *           description: Todo status
 *         priority:
 *           type: string
 *           enum: [low, medium, high]
 *           description: Todo priority
 *         dueDate:
 *           type: string
 *           format: date
 *           description: Due date
 *         userId:
 *           type: string
 *           description: User ID who owns this todo
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       example:
 *         _id: "507f1f77bcf86cd799439011"
 *         title: "Learn Node.js"
 *         description: "Complete Node.js tutorial"
 *         status: "pending"
 *         priority: "high"
 *         dueDate: "2025-10-10"
 *         userId: "507f1f77bcf86cd799439012"
 *         createdAt: "2025-10-04T10:00:00.000Z"
 *         updatedAt: "2025-10-04T10:00:00.000Z"
 *     
 *     TodoInput:
 *       type: object
 *       required:
 *         - title
 *         - userId
 *       properties:
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         status:
 *           type: string
 *           enum: [pending, in-progress, completed]
 *           default: pending
 *         priority:
 *           type: string
 *           enum: [low, medium, high]
 *           default: medium
 *         dueDate:
 *           type: string
 *           format: date
 *         userId:
 *           type: string
 *       example:
 *         title: "New Todo Item"
 *         description: "This is a new todo item"
 *         status: "pending"
 *         priority: "medium"
 *         dueDate: "2025-10-20"
 *         userId: "507f1f77bcf86cd799439012"
 *
 *     ApiResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: object
 *         statusCode:
 *           type: number
 *         timestamp:
 *           type: string
 */

/**
 * @swagger
 * tags:
 *   name: Todos
 *   description: Todo management API
 */

/**
 * @swagger
 * /api/todos:
 *   post:
 *     summary: Tạo todo mới
 *     tags: [Todos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TodoInput'
 *     responses:
 *       201:
 *         description: Todo được tạo thành công
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Dữ liệu không hợp lệ
 *       500:
 *         description: Server error
 */
router.post('/', 
    authenticate,
    validate(schemas.todo.create), 
    asyncHandler(todoController.create.bind(todoController))
);

/**
 * @swagger
 * /api/todos:
 *   get:
 *     summary: Lấy danh sách todos với filter và sort nâng cao
 *     tags: [Todos]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Tìm kiếm theo title hoặc description
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Lọc theo user ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, in-progress, completed]
 *         description: Lọc theo status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *         description: Lọc theo priority
 *       - in: query
 *         name: dueDateFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Lọc từ ngày (yyyy-mm-dd)
 *       - in: query
 *         name: dueDateTo
 *         schema:
 *           type: string
 *           format: date
 *         description: Lọc đến ngày (yyyy-mm-dd)
 *       - in: query
 *         name: overdue
 *         schema:
 *           type: boolean
 *         description: Chỉ lấy todos quá hạn
 *       - in: query
 *         name: completed
 *         schema:
 *           type: boolean
 *         description: Lọc theo trạng thái hoàn thành
 *       - in: query
 *         name: hasDescription
 *         schema:
 *           type: boolean
 *         description: Lọc todos có/không có description
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Số trang
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Số items per page
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [title, createdAt, updatedAt, priority, dueDate, status]
 *           default: createdAt
 *         description: Trường để sort
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Thứ tự sort
 *     responses:
 *       200:
 *         description: Danh sách todos với pagination
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     items:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Todo'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *                         hasNext:
 *                           type: boolean
 *                         hasPrev:
 *                           type: boolean
 */
router.get('/', 
    optionalAuth,
    validate(schemas.query.pagination, 'query'),
    validate(schemas.query.todoFilter, 'query'),
    asyncHandler(todoController.findAll.bind(todoController))
);

/**
 * @swagger
 * /api/todos/{id}:
 *   get:
 *     summary: Lấy todo theo ID
 *     tags: [Todos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Todo ID
 *       - in: query
 *         name: fields
 *         schema:
 *           type: string
 *           example: 'title,status,priority'
 *         description: Select specific fields
 *     responses:
 *       200:
 *         description: Todo details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Todo not found
 */
router.get('/:id', 
    optionalAuth,
    validateObjectId('id'),
    asyncHandler(todoController.findById.bind(todoController))
);

/**
 * @swagger
 * /api/todos/{id}:
 *   put:
 *     summary: Cập nhật todo
 *     tags: [Todos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Todo ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TodoInput'
 *     responses:
 *       200:
 *         description: Todo được cập nhật thành công
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Todo not found
 *       500:
 *         description: Server error
 */
router.put('/:id', 
    validateObjectId('id'),
    validate(schemas.todo.update),
    asyncHandler(todoController.updateById.bind(todoController))
);

/**
 * @swagger
 * /api/todos/{id}:
 *   delete:
 *     summary: Xóa todo
 *     tags: [Todos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Todo ID
 *     responses:
 *       200:
 *         description: Todo được xóa thành công
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Todo not found
 *       500:
 *         description: Server error
 */
router.delete('/:id', 
    validateObjectId('id'),
    asyncHandler(todoController.deleteById.bind(todoController))
);

/**
 * @swagger
 * /api/todos/{id}/status:
 *   patch:
 *     summary: Cập nhật status của todo
 *     tags: [Todos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Todo ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, in-progress, completed]
 *             example:
 *               status: "completed"
 *     responses:
 *       200:
 *         description: Status được cập nhật thành công
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Todo not found
 *       400:
 *         description: Invalid status
 */
router.patch('/:id/status', 
    validateObjectId('id'),
    validate(schemas.todo.updateStatus),
    asyncHandler(todoController.updateStatus.bind(todoController))
);

/**
 * @swagger
 * /api/todos/user/{userId}:
 *   get:
 *     summary: Lấy todos của một user cụ thể
 *     tags: [Todos]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, in-progress, completed]
 *         description: Lọc theo status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *         description: Lọc theo priority
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Số trang
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Số items per page
 *     responses:
 *       200:
 *         description: Danh sách todos của user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: User not found
 */
router.get('/user/:userId', 
    validateObjectId('userId'),
    validate(schemas.query.pagination, 'query'),
    asyncHandler(todoController.getTodosByUser.bind(todoController))
);

/**
 * @swagger
 * /api/todos/stats/summary:
 *   get:
 *     summary: Lấy thống kê todos
 *     tags: [Todos]
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Thống kê cho user cụ thể
 *     responses:
 *       200:
 *         description: Thống kê todos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     pending:
 *                       type: integer
 *                     inProgress:
 *                       type: integer
 *                     completed:
 *                       type: integer
 *                     byPriority:
 *                       type: object
 *                       properties:
 *                         low:
 *                           type: integer
 *                         medium:
 *                           type: integer
 *                         high:
 *                           type: integer
 */
router.get('/stats/summary', 
    asyncHandler(todoController.getStats.bind(todoController))
);

/**
 * @swagger
 * /api/todos/overdue:
 *   get:
 *     summary: Lấy danh sách todos quá hạn
 *     tags: [Todos]
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Lọc theo user ID (optional)
 *     responses:
 *       200:
 *         description: Danh sách todos quá hạn
 */
router.get('/overdue', 
    asyncHandler(todoController.getOverdueTodos.bind(todoController))
);

/**
 * @swagger
 * /api/todos/due-soon:
 *   get:
 *     summary: Lấy danh sách todos sắp đến hạn
 *     tags: [Todos]
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Lọc theo user ID (optional)
 *       - in: query
 *         name: days
 *         schema:
 *           type: number
 *           default: 7
 *         description: Số ngày tới để xem xét "sắp đến hạn"
 *     responses:
 *       200:
 *         description: Danh sách todos sắp đến hạn
 */
router.get('/due-soon', 
    asyncHandler(todoController.getDueSoonTodos.bind(todoController))
);

module.exports = router;
