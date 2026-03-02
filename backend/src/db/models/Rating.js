const BaseModel = require('./BaseModel');
const { getAll, run } = require('../index');
const { v4: uuidv4 } = require('uuid');

class Rating extends BaseModel {
  static tableName = 'ratings';
  static fillable = ['user_id', 'music_id', 'score', 'comment'];

  static findWithDetails(options = {}) {
    const { music_id, user_id, page = 1, limit = 10 } = options;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    
    let sql = `
      SELECT r.*, u.username, m.title as music_title, m.artist 
      FROM ratings r 
      JOIN users u ON r.user_id = u.id 
      JOIN music m ON r.music_id = m.id 
      WHERE 1=1
    `;
    const params = [];
    
    if (music_id) {
      sql += ' AND r.music_id = ?';
      params.push(music_id);
    }
    
    if (user_id) {
      sql += ' AND r.user_id = ?';
      params.push(user_id);
    }
    
    sql += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
    params.push(limitNum, (pageNum - 1) * limitNum);
    
    return getAll(sql, params);
  }

  static findByUser(userId) {
    return getAll(
      `SELECT r.*, m.title as music_title, m.artist 
       FROM ratings r 
       JOIN music m ON r.music_id = m.id 
       WHERE r.user_id = ? 
       ORDER BY r.created_at DESC`,
      [userId]
    );
  }

  static upsert(data) {
    const { user_id, music_id, score, comment } = data;
    
    const existing = this.findOne({ user_id, music_id });
    
    if (existing) {
      run(
        'UPDATE ratings SET score = ?, comment = ?, created_at = CURRENT_TIMESTAMP WHERE id = ?',
        [score, comment || null, existing.id]
      );
      return { ...existing, score, comment, updated: true };
    }
    
    const id = uuidv4();
    run(
      'INSERT INTO ratings (id, user_id, music_id, score, comment) VALUES (?, ?, ?, ?, ?)',
      [id, user_id, music_id, score, comment || null]
    );
    return { id, user_id, music_id, score, comment, updated: false };
  }
}

module.exports = Rating;
