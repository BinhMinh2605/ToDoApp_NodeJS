const helmet = require('helmet');
const cors = require('cors');

// Đơn giản CORS cho development
const corsOptions = {
    origin: true, // Allow all origins in development
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH', 'HEAD'],
    allowedHeaders: [
        'Content-Type', 
        'Authorization', 
        'X-Requested-With',
        'Accept',
        'Origin',
        'Access-Control-Request-Method',
        'Access-Control-Request-Headers',
        'Cache-Control',
        'Pragma'
    ],
    exposedHeaders: ['X-Total-Count', 'Authorization'],
    preflightContinue: false,
    optionsSuccessStatus: 200,
    maxAge: 86400 // 24 hours
};

// Security middleware setup
const setupSecurity = (app) => {
    // CORS - must be first
    app.use(cors(corsOptions));
    
    // Additional CORS headers for all requests
    app.use((req, res, next) => {
        console.log(`🌐 ${req.method} ${req.path} from ${req.headers.origin || 'no origin'}`);
        
        // Set CORS headers manually as backup
        res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
        res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS,PATCH,HEAD');
        res.header('Access-Control-Allow-Headers', 'Origin,X-Requested-With,Content-Type,Accept,Authorization,Cache-Control,Pragma');
        res.header('Access-Control-Allow-Credentials', 'true');
        
        // Handle preflight requests
        if (req.method === 'OPTIONS') {
            console.log(`✅ Preflight request handled for: ${req.path}`);
            return res.status(200).end();
        }
        
        next();
    });
    
    // Helmet for security headers - after CORS
    app.use(helmet({
        crossOriginEmbedderPolicy: false,
        crossOriginResourcePolicy: { policy: "cross-origin" },
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'", "https:", "data:"],
                scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https:"],
                imgSrc: ["'self'", "data:", "https:", "blob:"],
                fontSrc: ["'self'", "https:", "data:"],
                connectSrc: ["'self'", "https:", "http:", "ws:", "wss:"],
                frameSrc: ["'none'"],
                objectSrc: ["'none'"],
                mediaSrc: ["'self'"],
                manifestSrc: ["'self'"]
            }
        }
    }));
};

module.exports = setupSecurity;