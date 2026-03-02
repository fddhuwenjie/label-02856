const fs = require('fs');
const path = require('path');
const config = require('../config');

const levels = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = levels[config.logLevel] || levels.info;

const logsDir = path.join(process.cwd(), 'logs');
let logStream = null;
let errorStream = null;

const ensureLogsDir = () => {
  if (config.env === 'production' && !fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }
};

const getLogStreams = () => {
  if (config.env === 'production' && !logStream) {
    ensureLogsDir();
    const date = new Date().toISOString().split('T')[0];
    logStream = fs.createWriteStream(path.join(logsDir, `app-${date}.log`), { flags: 'a' });
    errorStream = fs.createWriteStream(path.join(logsDir, `error-${date}.log`), { flags: 'a' });
  }
  return { logStream, errorStream };
};

const formatDate = () => new Date().toISOString();

const formatMessage = (level, message, meta = {}) => {
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `[${formatDate()}] [${level.toUpperCase()}] ${message}${metaStr}`;
};

const log = (level, message, meta) => {
  if (levels[level] <= currentLevel) {
    const formatted = formatMessage(level, message, meta);
    
    if (level === 'error') {
      console.error(formatted);
    } else if (level === 'warn') {
      console.warn(formatted);
    } else {
      console.log(formatted);
    }
    
    if (config.env === 'production') {
      const streams = getLogStreams();
      if (streams.logStream) {
        streams.logStream.write(formatted + '\n');
      }
      if (level === 'error' && streams.errorStream) {
        streams.errorStream.write(formatted + '\n');
      }
    }
  }
};

const closeStreams = () => {
  if (logStream) {
    logStream.end();
    logStream = null;
  }
  if (errorStream) {
    errorStream.end();
    errorStream = null;
  }
};

module.exports = {
  error: (message, meta) => log('error', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  info: (message, meta) => log('info', message, meta),
  debug: (message, meta) => log('debug', message, meta),
  close: closeStreams,
  
  requestLogger: (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      log('info', `${req.method} ${req.path}`, {
        status: res.statusCode,
        duration: `${duration}ms`,
        ip: req.ip
      });
    });
    next();
  }
};
