const express = require('express');
const cors = require('cors');
const config = require('./config');
const logger = require('./utils/logger');
const { initDb } = require('./db');
const { seedDatabase } = require('./db/seed');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { rateLimit, sanitizeInput, securityHeaders } = require('./middleware/security');

// 路由
const authRoutes = require('./routes/auth');
const musicRoutes = require('./routes/music');
const ratingsRoutes = require('./routes/ratings');
const usersRoutes = require('./routes/users');
const statsRoutes = require('./routes/stats');

const app = express();

// 安全中间件
app.use(securityHeaders);
app.use(rateLimit({ windowMs: 60000, max: 100 }));

// 基础中间件
app.use(cors({
  origin: config.env === 'production' ? false : '*',
  credentials: true
}));
app.use(express.json({ limit: '10kb' }));
app.use(sanitizeInput);
app.use(logger.requestLogger);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/music', musicRoutes);
app.use('/api/ratings', ratingsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/stats', statsRoutes);

// 流派路由（独立端点）
const { Music } = require('./db/models');
app.get('/api/genres', (req, res) => {
  res.json(Music.getGenres());
});

// 404 处理
app.use('/api/*', notFoundHandler);

// 全局错误处理
app.use(errorHandler);

let server = null;

// 启动服务器
const startServer = async () => {
  try {
    await initDb();
    seedDatabase();
    
    server = app.listen(config.port, () => {
      logger.info(`Server started`, { port: config.port, env: config.env });
    });
    
    return server;
  } catch (error) {
    logger.error('Failed to start server', { error: error.message });
    process.exit(1);
  }
};

// 关闭服务器
const closeServer = () => {
  return new Promise((resolve) => {
    if (server) {
      server.close(() => {
        logger.info('Server closed');
        resolve();
      });
    } else {
      resolve();
    }
  });
};

// 优雅关闭
const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received, shutting down gracefully`);
  await closeServer();
  process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection', { reason: reason?.message || reason });
});

// 仅在非测试环境下自动启动
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = { app, startServer, closeServer };
