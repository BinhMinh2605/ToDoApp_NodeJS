const Joi = require('joi');

/**
 * Validation schemas using Joi
 */
const schemas = {
    // User validation schemas
    user: {
        register: Joi.object({
            username: Joi.string()
                .alphanum()
                .min(3)
                .max(30)
                .required()
                .messages({
                    'string.alphanum': 'Username chỉ được chứa ký tự và số',
                    'string.min': 'Username phải có ít nhất 3 ký tự',
                    'string.max': 'Username không được quá 30 ký tự',
                    'any.required': 'Username là bắt buộc'
                }),
            email: Joi.string()
                .email()
                .required()
                .messages({
                    'string.email': 'Email không hợp lệ',
                    'any.required': 'Email là bắt buộc'
                }),
            password: Joi.string()
                .min(6)
                .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)'))
                .required()
                .messages({
                    'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
                    'string.pattern.base': 'Mật khẩu phải chứa ít nhất 1 chữ hoa, 1 chữ thường và 1 số',
                    'any.required': 'Mật khẩu là bắt buộc'
                })
        }),
        
        login: Joi.object({
            email: Joi.string()
                .email()
                .required()
                .messages({
                    'string.email': 'Email không hợp lệ',
                    'any.required': 'Email là bắt buộc'
                }),
            password: Joi.string()
                .required()
                .messages({
                    'any.required': 'Mật khẩu là bắt buộc'
                })
        }),
        
        update: Joi.object({
            username: Joi.string()
                .alphanum()
                .min(3)
                .max(30)
                .optional(),
            email: Joi.string()
                .email()
                .optional()
        })
    },

    // Todo validation schemas
    todo: {
        create: Joi.object({
            title: Joi.string()
                .min(1)
                .max(200)
                .required()
                .messages({
                    'string.min': 'Tiêu đề không được để trống',
                    'string.max': 'Tiêu đề không được quá 200 ký tự',
                    'any.required': 'Tiêu đề là bắt buộc'
                }),
            description: Joi.string()
                .max(1000)
                .optional()
                .allow('')
                .messages({
                    'string.max': 'Mô tả không được quá 1000 ký tự'
                }),
            priority: Joi.string()
                .valid('low', 'medium', 'high')
                .default('medium')
                .messages({
                    'any.only': 'Độ ưu tiên phải là: low, medium hoặc high'
                }),
            dueDate: Joi.date()
                .greater('now')
                .optional()
                .messages({
                    'date.greater': 'Ngày hết hạn phải là ngày trong tương lai'
                }),
            userId: Joi.string()
                .pattern(/^[0-9a-fA-F]{24}$/)
                .required()
                .messages({
                    'string.pattern.base': 'User ID không hợp lệ',
                    'any.required': 'User ID là bắt buộc'
                })
        }),
        
        update: Joi.object({
            title: Joi.string()
                .min(1)
                .max(200)
                .optional(),
            description: Joi.string()
                .max(1000)
                .optional()
                .allow(''),
            priority: Joi.string()
                .valid('low', 'medium', 'high')
                .optional(),
            status: Joi.string()
                .valid('pending', 'in-progress', 'completed')
                .optional(),
            dueDate: Joi.date()
                .greater('now')
                .optional()
                .allow(null)
        }),
        
        updateStatus: Joi.object({
            status: Joi.string()
                .valid('pending', 'in-progress', 'completed')
                .required()
                .messages({
                    'any.only': 'Trạng thái phải là: pending, in-progress hoặc completed',
                    'any.required': 'Trạng thái là bắt buộc'
                })
        })
    },

    // Query parameter validation
    query: {
        pagination: Joi.object({
            page: Joi.number()
                .integer()
                .min(1)
                .default(1),
            limit: Joi.number()
                .integer()
                .min(1)
                .max(100)
                .default(10),
            sort: Joi.string()
                .valid('title', 'createdAt', 'updatedAt', 'priority', 'dueDate', 'status')
                .default('createdAt'),
            order: Joi.string()
                .valid('asc', 'desc')
                .default('desc'),
            search: Joi.string()
                .min(1)
                .max(200)
                .optional()
        }),
        
        todoFilter: Joi.object({
            status: Joi.string()
                .valid('pending', 'in-progress', 'completed')
                .optional(),
            priority: Joi.string()
                .valid('low', 'medium', 'high')
                .optional(),
            userId: Joi.string()
                .pattern(/^[0-9a-fA-F]{24}$/)
                .optional(),
            dueDateFrom: Joi.date()
                .optional()
                .messages({
                    'date.base': 'Ngày bắt đầu phải là ngày hợp lệ'
                }),
            dueDateTo: Joi.date()
                .min(Joi.ref('dueDateFrom'))
                .optional()
                .messages({
                    'date.base': 'Ngày kết thúc phải là ngày hợp lệ',
                    'date.min': 'Ngày kết thúc phải sau ngày bắt đầu'
                }),
            overdue: Joi.boolean()
                .optional()
                .messages({
                    'boolean.base': 'Overdue phải là true hoặc false'
                }),
            completed: Joi.boolean()
                .optional(),
            hasDescription: Joi.boolean()
                .optional()
        })
    },

    // MongoDB ObjectId validation
    objectId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
            'string.pattern.base': 'ID không hợp lệ',
            'any.required': 'ID là bắt buộc'
        })
};

/**
 * Middleware để validate request data
 */
const validate = (schema, property = 'body') => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req[property], {
            abortEarly: false, // Trả về tất cả lỗi
            allowUnknown: true, // Cho phép các field không được định nghĩa
            stripUnknown: true // Loại bỏ các field không được định nghĩa
        });

        if (error) {
            const details = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
                value: detail.context.value
            }));

            return res.status(400).json({
                success: false,
                statusCode: 400,
                message: 'Dữ liệu không hợp lệ',
                details,
                timestamp: new Date().toISOString()
            });
        }

        // Cập nhật request với dữ liệu đã được validate
        req[property] = value;
        next();
    };
};

/**
 * Middleware để validate MongoDB ObjectId trong params
 */
const validateObjectId = (paramName = 'id') => {
    return (req, res, next) => {
        const { error } = schemas.objectId.validate(req.params[paramName]);
        
        if (error) {
            return res.status(400).json({
                success: false,
                statusCode: 400,
                message: `${paramName} không hợp lệ`,
                details: [{
                    field: paramName,
                    message: error.details[0].message,
                    value: req.params[paramName]
                }],
                timestamp: new Date().toISOString()
            });
        }
        
        next();
    };
};

module.exports = {
    schemas,
    validate,
    validateObjectId
};