const express = require('express');
const { Music, Rating } = require('../db/models');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { ValidationError, NotFoundError } = require('../utils/errors');
const logger = require('../utils/logger');

const router = express.Router();

// 获取音乐列表
router.get('/', asyncHandler(async (req, res) => {
  const result = Music.search(req.query);
  res.json(result);
}));

// 获取单个音乐详情
router.get('/:id', asyncHandler(async (req, res) => {
  const music = Music.findWithRating(req.params.id);
  if (!music) throw new NotFoundError('音乐不存在');
  res.json(music);
}));

// 创建音乐（管理员）
router.post('/', authenticate, requireAdmin, asyncHandler(async (req, res) => {
  const { title, artist, album, genre, year, cover_url } = req.body;
  
  if (!title || !artist) {
    throw new ValidationError('标题和歌手必填');
  }

  if (year && (year < 1900 || year > new Date().getFullYear() + 1)) {
    throw new ValidationError('年份无效');
  }

  const music = Music.create({ title, artist, album, genre, year, cover_url });
  logger.info('Music created', { id: music.id, title, artist });
  
  res.status(201).json(music);
}));

// 更新音乐（管理员）
router.put('/:id', authenticate, requireAdmin, asyncHandler(async (req, res) => {
  const { title, artist, album, genre, year, cover_url } = req.body;
  
  if (!Music.findById(req.params.id)) {
    throw new NotFoundError('音乐不存在');
  }

  if (!title || !artist) {
    throw new ValidationError('标题和歌手必填');
  }

  const music = Music.update(req.params.id, { title, artist, album, genre, year, cover_url });
  logger.info('Music updated', { id: req.params.id, title });
  
  res.json(music);
}));

// 删除音乐（管理员）
router.delete('/:id', authenticate, requireAdmin, asyncHandler(async (req, res) => {
  if (!Music.findById(req.params.id)) {
    throw new NotFoundError('音乐不存在');
  }

  Rating.deleteWhere({ music_id: req.params.id });
  Music.delete(req.params.id);
  
  logger.info('Music deleted', { id: req.params.id });
  res.json({ success: true, message: '删除成功' });
}));

module.exports = router;
