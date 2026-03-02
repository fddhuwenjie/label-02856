const { initDb } = require('../db');
const { seedDatabase } = require('../db/seed');

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.LOG_LEVEL = 'error';
  
  await initDb();
  seedDatabase();
});

afterAll(async () => {
  await new Promise((resolve) => setTimeout(resolve, 100));
});
