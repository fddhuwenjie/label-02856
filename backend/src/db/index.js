const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const config = require('../config');
const logger = require('../utils/logger');

let db = null;

// 确保数据目录存在
const ensureDataDir = () => {
  const dataDir = path.dirname(config.dbPath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    logger.info('Created data directory', { path: dataDir });
  }
};

// 保存数据库到文件
const saveDb = () => {
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(config.dbPath, buffer);
    logger.debug('Database saved to disk');
  } catch (error) {
    logger.error('Failed to save database', { error: error.message });
    throw error;
  }
};

// 初始化数据库
const initDb = async () => {
  ensureDataDir();
  const SQL = await initSqlJs();
  
  try {
    if (fs.existsSync(config.dbPath)) {
      const fileBuffer = fs.readFileSync(config.dbPath);
      db = new SQL.Database(fileBuffer);
      logger.info('Loaded existing database', { path: config.dbPath });
    } else {
      db = new SQL.Database();
      logger.info('Created new database');
    }
  } catch (error) {
    logger.warn('Failed to load database, creating new one', { error: error.message });
    db = new SQL.Database();
  }

  // 创建表
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS music (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      album TEXT,
      genre TEXT,
      year INTEGER,
      cover_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS ratings (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      music_id TEXT NOT NULL,
      score INTEGER NOT NULL CHECK(score >= 1 AND score <= 5),
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, music_id)
    )
  `);

  // 创建索引优化查询性能
  db.run('CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)');
  db.run('CREATE INDEX IF NOT EXISTS idx_music_title ON music(title)');
  db.run('CREATE INDEX IF NOT EXISTS idx_music_artist ON music(artist)');
  db.run('CREATE INDEX IF NOT EXISTS idx_music_genre ON music(genre)');
  db.run('CREATE INDEX IF NOT EXISTS idx_ratings_user_id ON ratings(user_id)');
  db.run('CREATE INDEX IF NOT EXISTS idx_ratings_music_id ON ratings(music_id)');
  db.run('CREATE INDEX IF NOT EXISTS idx_ratings_created_at ON ratings(created_at)');

  saveDb();
  logger.info('Database initialized successfully');
  return db;
};

// 查询单条记录
const getOne = (sql, params = []) => {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  if (stmt.step()) {
    const row = stmt.getAsObject();
    stmt.free();
    return row;
  }
  stmt.free();
  return null;
};

// 查询多条记录
const getAll = (sql, params = []) => {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const results = [];
  while (stmt.step()) results.push(stmt.getAsObject());
  stmt.free();
  return results;
};

// 执行写操作
const run = (sql, params = []) => {
  try {
    db.run(sql, params);
    saveDb();
  } catch (error) {
    logger.error('Database operation failed', { sql, error: error.message });
    throw error;
  }
};

// 获取数据库实例
const getDb = () => db;

module.exports = {
  initDb,
  getOne,
  getAll,
  run,
  getDb,
  saveDb
};
