/**
 * Server utilities
 */
class ServerUtils {
    /**
     * Log server startup info
     */
    static logStartup(port) {
        console.log('🚀 Todo App Backend is running');
        console.log(`📍 Server: http://localhost:${port}`);
        console.log(`📖 API Docs: http://localhost:${port}/api/docs`);
        console.log(`🔍 Health Check: http://localhost:${port}/api/health`);
    }

    /**
     * Database connection với error handling
     */
    static async connectDB(db) {
        try {
            await db.mongoose.connect(db.url);
            console.log('✅ Connected to MongoDB successfully');
        } catch (error) {
            console.error('❌ Database connection failed:', error);
            process.exit(1);
        }
    }
}

module.exports = ServerUtils;