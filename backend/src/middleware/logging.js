const morgan = require('morgan');

// Custom token for response time
morgan.token('response-time-ms', (req, res) => {
    const responseTime = res.getHeader('X-Response-Time');
    return responseTime ? `${responseTime}ms` : '';
});

// Custom logging format
const logFormat = process.env.NODE_ENV === 'production' 
    ? 'combined'
    : ':method :url :status :res[content-length] - :response-time ms';

// Request logging middleware setup
const setupLogging = (app) => {
    // Skip logging for health checks and static files
    const skip = (req, res) => {
        return req.url === '/health' || 
               req.url === '/favicon.ico' ||
               req.url.startsWith('/static');
    };

    // Morgan logging
    app.use(morgan(logFormat, {
        skip,
        stream: {
            write: (message) => {
                // Remove trailing newline
                console.log(message.trim());
            }
        }
    }));

    // Request timestamp middleware
    app.use((req, res, next) => {
        req.timestamp = new Date().toISOString();
        next();
    });
};

module.exports = setupLogging;