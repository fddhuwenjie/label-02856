const BaseModel = require('./BaseModel');
const { getOne, getAll } = require('../index');

class Music extends BaseModel {
  static tableName = 'music';
  static fillable = ['title', 'artist', 'album', 'genre', 'year', 'cover_url'];

  static search(options = {}) {
    const { search, genre, page = 1, limit = 10 } = options;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    
    let sql = 'SELECT * FROM music WHERE 1=1';
    const params = [];
    
    if (search) {
      sql += ' AND (title LIKE ? OR artist LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    if (genre) {
      sql += ' AND genre = ?';
      params.push(genre);
    }
    
    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
    const { total } = getOne(countSql, params);
    
    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limitNum, (pageNum - 1) * limitNum);
    
    const data = getAll(sql, params);
    
    return {
      data,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    };
  }

  static findWithRating(id) {
    const music = this.findById(id);
    if (!music) return null;
    
    const rating = getOne(
      'SELECT AVG(score) as avg, COUNT(*) as count FROM ratings WHERE music_id = ?',
      [id]
    );
    
    return {
      ...music,
      avgRating: rating?.avg || 0,
      ratingCount: rating?.count || 0
    };
  }

  static getGenres() {
    const genres = getAll('SELECT DISTINCT genre FROM music WHERE genre IS NOT NULL');
    return genres.map(g => g.genre);
  }

  static getTopRated(limit = 5) {
    return getAll(`
      SELECT m.*, AVG(r.score) as avg_score, COUNT(r.id) as rating_count 
      FROM music m 
      LEFT JOIN ratings r ON m.id = r.music_id 
      GROUP BY m.id 
      HAVING rating_count > 0 
      ORDER BY avg_score DESC 
      LIMIT ?
    `, [limit]);
  }
}

module.exports = Music;
