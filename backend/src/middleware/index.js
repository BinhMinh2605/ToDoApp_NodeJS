// Central middleware exports
const setupSecurity = require('./security');
const setupBodyParser = require('./bodyParser');
const setupLogging = require('./logging');
const { setupErrorHandling } = require('./errorHandler');

// Apply all middleware in correct order
const setupMiddleware = (app) => {
    console.log('🔧 Setting up middleware...');
    
    // 1. Security first
    setupSecurity(app);
    
    // 2. Logging
    setupLogging(app);
    
    // 3. Body parsing
    setupBodyParser(app);
    
    console.log('✅ Middleware setup complete');
};

// Apply error handling (must be after routes)
const setupErrorMiddleware = (app) => {
    setupErrorHandling(app);
};

module.exports = {
    setupMiddleware,
    setupErrorMiddleware,
    setupSecurity,
    setupBodyParser,
    setupLogging,
    setupErrorHandling
};