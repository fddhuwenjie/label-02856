const express = require('express');
const { Rating, Music } = require('../db/models');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { ValidationError, NotFoundError } = require('../utils/errors');
const logger = require('../utils/logger');

const router = express.Router();

// 获取评分列表
router.get('/', asyncHandler(async (req, res) => {
  const ratings = Rating.findWithDetails(req.query);
  res.json({ data: ratings });
}));

// 获取当前用户的评分记录
router.get('/my', authenticate, asyncHandler(async (req, res) => {
  const ratings = Rating.findByUser(req.user.id);
  res.json({ data: ratings });
}));

// 提交评分
router.post('/', authenticate, asyncHandler(async (req, res) => {
  const { music_id, score, comment } = req.body;
  
  if (!music_id) {
    throw new ValidationError('音乐ID必填');
  }
  
  if (!score || score < 1 || score > 5) {
    throw new ValidationError('评分必须在1-5之间');
  }

  if (!Music.findById(music_id)) {
    throw new NotFoundError('音乐不存在');
  }

  const result = Rating.upsert({
    user_id: req.user.id,
    music_id,
    score,
    comment
  });

  logger.info(result.updated ? 'Rating updated' : 'Rating created', {
    userId: req.user.id,
    musicId: music_id,
    score
  });
  
  res.json(result);
}));

module.exports = router;
