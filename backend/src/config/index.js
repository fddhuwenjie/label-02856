const path = require('path');

module.exports = {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || 'music-rating-secret-key',
  jwtExpiresIn: '7d',
  dbPath: process.env.NODE_ENV === 'production' 
    ? '/app/data/music.db' 
    : path.join(__dirname, '../../data/music.db'),
  logLevel: process.env.LOG_LEVEL || 'info',
  env: process.env.NODE_ENV || 'development'
};
