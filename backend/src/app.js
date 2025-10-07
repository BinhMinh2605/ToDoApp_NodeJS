const express = require('express');
const path = require('path');
const ServerUtils = require('./utils/serverUtils');

// Import config, routes và middleware
const db = require('./models');
const routes = require('./routes');
const { setupMiddleware, setupErrorMiddleware } = require('./middleware');

class App {
    constructor() {
        this.app = express();
        this.setupMiddleware();
        this.setupRoutes();
        this.setupErrorHandling();
    }

    setupMiddleware() {
        // Apply all middleware from middleware folder
        setupMiddleware(this.app);
    }

    setupRoutes() {
        // Favicon route để tránh 404 error
        this.app.get('/favicon.ico', (req, res) => {
            res.status(204).end(); // No content
        });
        
        // API routes
        this.app.use('/api', routes);

        // Root route
        this.app.get('/', (req, res) => {
            res.json({
                success: true,
                message: 'Todo App Backend API',
                version: '1.0.0',
                endpoints: {
                    api: '/api',
                    docs: '/api/docs',
                    health: '/api/health'
                }
            });
        });
    }

    setupErrorHandling() {
        // Apply error handling middleware from middleware folder
        setupErrorMiddleware(this.app);
    }

    async connectDatabase() {
        return ServerUtils.connectDB(db);
    }

    start(port = 5000) {
        this.app.listen(port, () => {
            ServerUtils.logStartup(port);
            this.openBrowser(port);
        });
    }

    /**
     * Mở trình duyệt tự động
     */
    openBrowser(port) {
        if (process.env.AUTO_OPEN_BROWSER === 'false') {
            console.log(`🌐 Please open: http://localhost:${port}/api/docs`);
            return;
        }

        console.log(`🌐 Opening browser: http://localhost:${port}/api/docs`);
        
        setTimeout(async () => {
            try {
                const open = (await import('open')).default;
                await open(`http://localhost:${port}/api/docs`);
                console.log(`✅ Browser opened successfully`);
            } catch (error) {
                const { exec } = require('child_process');
                exec(`start "" "http://localhost:${port}/api/docs"`, (err) => {
                    if (err) {
                        console.log(`🌐 Please manually open: http://localhost:${port}/api/docs`);
                    } else {
                        console.log(`✅ Browser opened successfully`);
                    }
                });
            }
        }, 1000);
    }

}

module.exports = App;