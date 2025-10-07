const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Todo App API',
      version: '1.0.0',
      description: 'A simple Todo application API with user management',
      contact: {
        name: 'API Support',
        email: 'support@todoapp.com'
      }
    },
    servers: [
      {
        url: process.env.API_BASE_URL || 'http://localhost:3001',
        description: 'Development server'
      },
      {
        url: 'http://localhost:3001',
        description: 'Local development'
      },
      {
        url: 'https://localhost:3001',
        description: 'Local development (HTTPS)'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./src/routes/*.js'], // Đường dẫn đến các file routes
};

const specs = swaggerJsdoc(options);

module.exports = {
  specs,
  swaggerUi
};