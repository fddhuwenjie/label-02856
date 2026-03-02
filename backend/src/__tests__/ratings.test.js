const request = require('supertest');
const { app } = require('../index');

describe('Ratings API', () => {
  let userToken;
  let musicId;

  beforeAll(async () => {
    // 获取用户 token
    const userRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'user', password: 'user123' });
    userToken = userRes.body.token;

    // 获取一个音乐 ID
    const musicRes = await request(app).get('/api/music');
    musicId = musicRes.body.data[0]?.id;
  });

  describe('GET /api/ratings', () => {
    it('should return ratings list', async () => {
      const res = await request(app).get('/api/ratings');
      
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should filter by music_id', async () => {
      if (musicId) {
        const res = await request(app)
          .get('/api/ratings')
          .query({ music_id: musicId });
        
        expect(res.status).toBe(200);
        res.body.data.forEach(rating => {
          expect(rating.music_id).toBe(musicId);
        });
      }
    });
  });

  describe('POST /api/ratings', () => {
    it('should create rating', async () => {
      if (musicId) {
        const res = await request(app)
          .post('/api/ratings')
          .set('Authorization', `Bearer ${userToken}`)
          .send({
            music_id: musicId,
            score: 5,
            comment: '非常好听！'
          });
        
        expect(res.status).toBe(200);
        expect(res.body.score).toBe(5);
        expect(res.body.music_id).toBe(musicId);
      }
    });

    it('should update existing rating', async () => {
      if (musicId) {
        // 再次评分同一首歌
        const res = await request(app)
          .post('/api/ratings')
          .set('Authorization', `Bearer ${userToken}`)
          .send({
            music_id: musicId,
            score: 4,
            comment: '更新评价'
          });
        
        expect(res.status).toBe(200);
        expect(res.body.score).toBe(4);
      }
    });

    it('should validate score range', async () => {
      if (musicId) {
        const res = await request(app)
          .post('/api/ratings')
          .set('Authorization', `Bearer ${userToken}`)
          .send({
            music_id: musicId,
            score: 6
          });
        
        expect(res.status).toBe(400);
      }
    });

    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/ratings')
        .send({
          music_id: musicId,
          score: 5
        });
      
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/ratings/my', () => {
    it('should return user ratings', async () => {
      const res = await request(app)
        .get('/api/ratings/my')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should require authentication', async () => {
      const res = await request(app).get('/api/ratings/my');
      expect(res.status).toBe(401);
    });
  });
});
