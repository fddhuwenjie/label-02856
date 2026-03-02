const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { getOne, run } = require('./index');
const logger = require('../utils/logger');

const seedDatabase = () => {
  // 创建管理员
  const adminExists = getOne('SELECT id FROM users WHERE username = ?', ['admin']);
  if (!adminExists) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    run('INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)', 
      [uuidv4(), 'admin', hashedPassword, 'admin']);
    logger.info('Created admin user');
  }

  // 创建测试用户
  const userExists = getOne('SELECT id FROM users WHERE username = ?', ['user']);
  if (!userExists) {
    const hashedPassword = bcrypt.hashSync('user123', 10);
    run('INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)', 
      [uuidv4(), 'user', hashedPassword, 'user']);
    logger.info('Created test user');
  }

  // 创建示例音乐数据
  const musicCount = getOne('SELECT COUNT(*) as count FROM music');
  if (musicCount.count === 0) {
    const sampleMusic = [
      { 
        title: '晴天', 
        artist: '周杰伦', 
        album: '叶惠美', 
        genre: '流行', 
        year: 2003,
        cover_url: 'https://y.qq.com/music/photo_new/T002R300x300M000000MkMni19ClKG_3.jpg'
      },
      { 
        title: '稻香', 
        artist: '周杰伦', 
        album: '魔杰座', 
        genre: '流行', 
        year: 2008,
        cover_url: 'https://y.qq.com/music/photo_new/T002R300x300M000002eFUFm2XYZ7z_3.jpg'
      },
      { 
        title: '七里香', 
        artist: '周杰伦', 
        album: '七里香', 
        genre: '流行', 
        year: 2004,
        cover_url: 'https://y.qq.com/music/photo_new/T002R300x300M000003DFRzD192KKD_3.jpg'
      },
      { 
        title: '夜曲', 
        artist: '周杰伦', 
        album: '十一月的萧邦', 
        genre: '流行', 
        year: 2005,
        cover_url: 'https://y.qq.com/music/photo_new/T002R300x300M000000f01724fd7TH_3.jpg'
      },
      { 
        title: '平凡之路', 
        artist: '朴树', 
        album: '猎户星座', 
        genre: '摇滚', 
        year: 2014,
        cover_url: 'https://y.qq.com/music/photo_new/T002R300x300M000003RMaRI1iFoYd_3.jpg'
      }
    ];
    
    sampleMusic.forEach(m => {
      run('INSERT INTO music (id, title, artist, album, genre, year, cover_url) VALUES (?, ?, ?, ?, ?, ?, ?)', 
        [uuidv4(), m.title, m.artist, m.album, m.genre, m.year, m.cover_url]);
    });
    
    logger.info('Created sample music data', { count: sampleMusic.length });
  }
};

module.exports = { seedDatabase };
