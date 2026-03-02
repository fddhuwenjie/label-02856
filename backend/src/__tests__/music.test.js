const request = require('supertest');
const { app } = require('../index');

describe('Music API', () => {
  let adminToken;
  let userToken;

  beforeAll(async () => {
    // 获取管理员 token
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' });
    adminToken = adminRes.body.token;

    // 获取普通用户 token
    const userRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'user', password: 'user123' });
    userToken = userRes.body.token;
  });

  describe('GET /api/music', () => {
    it('should return music list', async () => {
      const res = await request(app).get('/api/music');
      
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('total');
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should support pagination', async () => {
      const res = await request(app)
        .get('/api/music')
        .query({ page: 1, limit: 5 });
      
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeLessThanOrEqual(5);
      expect(res.body.page).toBe(1);
      expect(res.body.limit).toBe(5);
    });

    it('should support search', async () => {
      const res = await request(app)
        .get('/api/music')
        .query({ search: '周杰伦' });
      
      expect(res.status).toBe(200);
      res.body.data.forEach(music => {
        const matchesSearch = 
          music.title.includes('周杰伦') || 
          music.artist.includes('周杰伦');
        expect(matchesSearch).toBe(true);
      });
    });

    it('should support genre filter', async () => {
      const res = await request(app)
        .get('/api/music')
        .query({ genre: '流行' });
      
      expect(res.status).toBe(200);
      res.body.data.forEach(music => {
        expect(music.genre).toBe('流行');
      });
    });
  });

  describe('GET /api/music/:id', () => {
    it('should return music details', async () => {
      // 先获取一个音乐 ID
      const listRes = await request(app).get('/api/music');
      const musicId = listRes.body.data[0]?.id;
      
      if (musicId) {
        const res = await request(app).get(`/api/music/${musicId}`);
        
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('id', musicId);
        expect(res.body).toHaveProperty('title');
        expect(res.body).toHaveProperty('artist');
        expect(res.body).toHaveProperty('avgRating');
        expect(res.body).toHaveProperty('ratingCount');
      }
    });

    it('should return 404 for non-existent music', async () => {
      const res = await request(app).get('/api/music/non-existent-id');
      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/music', () => {
    it('should create music as admin', async () => {
      const res = await request(app)
        .post('/api/music')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: '测试歌曲',
          artist: '测试歌手',
          album: '测试专辑',
          genre: '流行',
          year: 2024
        });
      
      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.title).toBe('测试歌曲');
    });

    it('should reject creation without admin role', async () => {
      const res = await request(app)
        .post('/api/music')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: '测试歌曲',
          artist: '测试歌手'
        });
      
      expect(res.status).toBe(403);
    });

    it('should validate required fields', async () => {
      const res = await request(app)
        .post('/api/music')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: '只有标题' });
      
      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /api/music/:id', () => {
    it('should delete music as admin', async () => {
      // 先创建一个音乐
      const createRes = await request(app)
        .post('/api/music')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: '待删除歌曲',
          artist: '测试歌手'
        });
      
      const musicId = createRes.body.id;
      
      const res = await request(app)
        .delete(`/api/music/${musicId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
