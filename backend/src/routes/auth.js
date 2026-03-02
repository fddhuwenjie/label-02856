const express = require('express');
const { User } = require('../db/models');
const { authenticate, generateToken } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { validatePassword, validateUsername } = require('../middleware/security');
const { ValidationError, AuthenticationError, ConflictError } = require('../utils/errors');
const logger = require('../utils/logger');

const router = express.Router();

// 登录
router.post('/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    throw new ValidationError('用户名和密码必填');
  }

  const user = User.findByUsername(username);
  
  if (!user || !User.verifyPassword(user, password)) {
    await new Promise(resolve => setTimeout(resolve, 100));
    throw new AuthenticationError('用户名或密码错误');
  }

  const token = generateToken(user);
  logger.info('User logged in', { username: user.username });
  
  res.json({ token, user: User.toJSON(user) });
}));

// 注册
router.post('/register', asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    throw new ValidationError('用户名和密码必填');
  }

  const usernameValidation = validateUsername(username);
  if (!usernameValidation.isValid) {
    throw new ValidationError(usernameValidation.errors.join('; '));
  }

  const passwordValidation = validatePassword(password);
  if (!passwordValidation.isValid) {
    throw new ValidationError(passwordValidation.errors.join('; '));
  }

  if (User.findByUsername(username)) {
    throw new ConflictError('用户名已存在');
  }

  const user = User.create({ username, password, role: 'user' });
  const token = generateToken(user);
  logger.info('New user registered', { username });
  
  res.json({ token, user: User.toJSON(user) });
}));

// 获取当前用户信息
router.get('/me', authenticate, asyncHandler(async (req, res) => {
  const user = User.findById(req.user.id);
  res.json(User.toJSON(user));
}));

module.exports = router;
