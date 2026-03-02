const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');
const config = require('../config');

// 全局错误处理中间件
const errorHandler = (err, req, res, next) => {
  // 记录错误日志
  logger.error(err.message, {
    stack: err.stack,
    path: req.path,
    method: req.method,
    code: err.code
  });

  // 如果是已知的操作错误
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code
    });
  }

  // 处理特定类型的错误
  if (err.name === 'SyntaxError' && err.status === 400) {
    return res.status(400).json({
      error: '无效的 JSON 格式',
      code: 'INVALID_JSON'
    });
  }

  // 未知错误
  const statusCode = err.statusCode || 500;
  const message = config.env === 'production' 
    ? '服务器内部错误' 
    : err.message;

  res.status(statusCode).json({
    error: message,
    code: 'INTERNAL_ERROR',
    ...(config.env !== 'production' && { stack: err.stack })
  });
};

// 404 处理
const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: '接口不存在',
    code: 'NOT_FOUND'
  });
};

// 异步错误包装器
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler
};
