const ApiResponse = require('./ApiResponse');

class BaseRepository {
    constructor(model) {
        this.model = model;
    }

    async create(data) {
        try {
            const entity = new this.model(data);
            const saved = await entity.save();
            return ApiResponse.created(saved);
        } catch (error) {
            return ApiResponse.error('Create failed: ' + error.message);
        }
    }

    async findById(id) {
        try {
            const entity = await this.model.findById(id);
            if (!entity) {
                return ApiResponse.notFound('Entity not found');
            }
            return ApiResponse.success(entity);
        } catch (error) {
            return ApiResponse.error('Find failed: ' + error.message);
        }
    }

    async findAll(query = {}, options = {}) {
        try {
            const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
            const skip = (page - 1) * limit;
            
            const entities = await this.model
                .find(query)
                .sort(sort)
                .skip(skip)
                .limit(limit);

            const total = await this.model.countDocuments(query);
            
            return ApiResponse.success({
                items: entities,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / limit)
                }
            });
        } catch (error) {
            return ApiResponse.error('Find all failed: ' + error.message);
        }
    }

    async updateById(id, data) {
        try {
            const entity = await this.model.findByIdAndUpdate(
                id, 
                { ...data, updatedAt: new Date() }, 
                { new: true, runValidators: true }
            );
            
            if (!entity) {
                return ApiResponse.notFound('Entity not found');
            }
            
            return ApiResponse.success(entity, 'Updated successfully');
        } catch (error) {
            return ApiResponse.error('Update failed: ' + error.message);
        }
    }

    async deleteById(id) {
        try {
            const entity = await this.model.findByIdAndDelete(id);
            if (!entity) {
                return ApiResponse.notFound('Entity not found');
            }
            return ApiResponse.success(null, 'Deleted successfully');
        } catch (error) {
            return ApiResponse.error('Delete failed: ' + error.message);
        }
    }
}

module.exports = BaseRepository;