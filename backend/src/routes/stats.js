const express = require('express');
const { User, Music, Rating } = require('../db/models');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// 获取统计数据（管理员）
router.get('/', authenticate, requireAdmin, asyncHandler(async (req, res) => {
  res.json({
    musicCount: Music.count(),
    userCount: User.count(),
    ratingCount: Rating.count(),
    topRated: Music.getTopRated(5)
  });
}));

// 获取所有流派
router.get('/genres', asyncHandler(async (req, res) => {
  res.json(Music.getGenres());
}));

module.exports = router;
