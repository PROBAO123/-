import path from 'path';

export const config = {
  server: {
    port: Number(process.env.SERVER_PORT) || 3001,
    host: process.env.SERVER_HOST || '127.0.0.1',
  },
  openclaw: {
    baseUrl: process.env.OPENCLAW_BASE_URL || 'http://127.0.0.1:18789/v1',
    token: process.env.OPENCLAW_TOKEN || 'c453978b75e772d41c57de4d1adadc009d859167ef1506b4',
    models: {
      powerful: process.env.AI_MODEL_POWERFUL || 'deepseek/deepseek-v4-pro',
      fast: process.env.AI_MODEL_FAST || 'deepseek/deepseek-v4-flash',
      cheap: process.env.AI_MODEL_CHEAP || 'zai/glm-4.7-flashx',
    },
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'blog-cms-secret-change-in-production',
    expiresIn: '7d',
  },
  db: {
    path: path.join(__dirname, '..', 'data', 'blog.db'),
  },
  admin: {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123',
  },
};
