const logger = require('../utils/logger');

// 请求速率限制（简单实现）
const rateLimitStore = new Map();

const rateLimit = (options = {}) => {
  const { windowMs = 60000, max = 100 } = options;
  
  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    
    if (!rateLimitStore.has(key)) {
      rateLimitStore.set(key, { count: 1, startTime: now });
      return next();
    }
    
    const record = rateLimitStore.get(key);
    
    if (now - record.startTime > windowMs) {
      rateLimitStore.set(key, { count: 1, startTime: now });
      return next();
    }
    
    record.count++;
    
    if (record.count > max) {
      logger.warn('Rate limit exceeded', { ip: key, count: record.count });
      return res.status(429).json({
        error: '请求过于频繁，请稍后再试',
        code: 'RATE_LIMIT_EXCEEDED'
      });
    }
    
    next();
  };
};

// 清理过期的速率限制记录（仅在非测试环境）
let cleanupInterval = null;
if (process.env.NODE_ENV !== 'test') {
  cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitStore.entries()) {
      if (now - record.startTime > 60000) {
        rateLimitStore.delete(key);
      }
    }
  }, 60000);
  cleanupInterval.unref();
}

// 危险字符模式
const DANGEROUS_PATTERNS = [
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  /javascript:/gi,
  /on\w+\s*=/gi,
  /data:\s*text\/html/gi,
  /vbscript:/gi,
  /expression\s*\(/gi
];

// 输入清理中间件
const sanitizeInput = (req, res, next) => {
  const sanitize = (obj, depth = 0) => {
    // 防止深度嵌套攻击
    if (depth > 10) return obj;
    
    if (typeof obj === 'string') {
      let result = obj;
      for (const pattern of DANGEROUS_PATTERNS) {
        result = result.replace(pattern, '');
      }
      // 限制字符串长度
      return result.trim().slice(0, 10000);
    }
    if (Array.isArray(obj)) {
      // 限制数组长度
      return obj.slice(0, 100).map(item => sanitize(item, depth + 1));
    }
    if (obj && typeof obj === 'object') {
      const sanitized = {};
      const keys = Object.keys(obj).slice(0, 50); // 限制对象键数量
      for (const key of keys) {
        // 验证键名
        if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
          sanitized[key] = sanitize(obj[key], depth + 1);
        }
      }
      return sanitized;
    }
    return obj;
  };
  
  if (req.body) {
    req.body = sanitize(req.body);
  }
  if (req.query) {
    req.query = sanitize(req.query);
  }
  
  next();
};

// 安全响应头
const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'");
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  res.removeHeader('X-Powered-By');
  next();
};

// 密码强度验证
const validatePassword = (password) => {
  const errors = [];
  
  if (password.length < 6) {
    errors.push('密码长度至少6个字符');
  }
  if (password.length > 100) {
    errors.push('密码长度不能超过100个字符');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// 用户名验证
const validateUsername = (username) => {
  const errors = [];
  
  if (username.length < 2) {
    errors.push('用户名长度至少2个字符');
  }
  if (username.length > 20) {
    errors.push('用户名长度不能超过20个字符');
  }
  if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(username)) {
    errors.push('用户名只能包含字母、数字、下划线和中文');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  rateLimit,
  sanitizeInput,
  securityHeaders,
  validatePassword,
  validateUsername
};
