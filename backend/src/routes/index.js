const express = require('express');
const router = express.Router();
const { specs, swaggerUi } = require('../config/swagger');

// Import các routes
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const todoRoutes = require('./todoRoutes');

// Swagger Documentation
router.use('/docs', swaggerUi.serve);
router.get('/docs', swaggerUi.setup(specs, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Todo App API Documentation',
  swaggerOptions: {
    url: '/api/docs/swagger.json',
    validatorUrl: null,
    requestInterceptor: (request) => {
      console.log('🔍 Swagger Request:', request.url);
      return request;
    }
  }
}));

// Serve swagger JSON separately for better CORS handling
router.get('/docs/swagger.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.json(specs);
});

// Health check route
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'API is running',
        timestamp: new Date().toISOString()
    });
});

// Root route
router.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Todo App API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            todos: '/api/todos',
            health: '/api/health',
            docs: '/api/docs'
        }
    });
});

// Routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/todos', todoRoutes);

module.exports = router;
