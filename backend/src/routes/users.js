const express = require('express');
const { User, Rating } = require('../db/models');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { ValidationError, NotFoundError } = require('../utils/errors');
const logger = require('../utils/logger');

const router = express.Router();

// 获取用户列表（管理员）
router.get('/', authenticate, requireAdmin, asyncHandler(async (req, res) => {
  const users = User.findAllSafe({ orderBy: 'created_at DESC' });
  res.json({ data: users });
}));

// 删除用户（管理员）
router.delete('/:id', authenticate, requireAdmin, asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    throw new ValidationError('不能删除自己');
  }

  const user = User.findById(req.params.id);
  if (!user) throw new NotFoundError('用户不存在');
  if (user.role === 'admin') throw new ValidationError('不能删除管理员账号');

  Rating.deleteWhere({ user_id: req.params.id });
  User.delete(req.params.id);
  
  logger.info('User deleted', { id: req.params.id });
  res.json({ success: true, message: '删除成功' });
}));

module.exports = router;
