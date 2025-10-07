require('dotenv').config();
const App = require('./src/app');

// Tạo instance của app
const app = new App();

// Kết nối database
app.connectDatabase().then(() => {
    // Start server
    const PORT = process.env.PORT || 5000;
    app.start(PORT);
}).catch((error) => {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n⏹️ Shutting down server gracefully...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n⏹️ Server terminated');
    process.exit(0);
});