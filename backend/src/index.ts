import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

import express from 'express';
import cors from 'cors';
import { config } from './config';
import { initDatabase } from './database';
import { seedAdminUser } from './seed';
import authRoutes from './routes/auth.routes';
import postsRoutes from './routes/posts.routes';
import commentsRoutes from './routes/comments.routes';
import agentsRoutes from './routes/agents.routes';

async function main() {
  await initDatabase();
  seedAdminUser();

  const app = express();

  app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/posts', postsRoutes);
  app.use('/api/comments', commentsRoutes);
  app.use('/api/agents', agentsRoutes);

  app.listen(config.server.port, config.server.host, () => {
    console.log(`\n🚀 Blog CMS Backend running at http://${config.server.host}:${config.server.port}`);
    console.log(`📡 OpenClaw Gateway: ${config.openclaw.baseUrl}`);
    console.log(`🤖 AI Models:`);
    console.log(`   - Powerful: ${config.openclaw.models.powerful}`);
    console.log(`   - Fast:     ${config.openclaw.models.fast}`);
    console.log(`   - Cheap:    ${config.openclaw.models.cheap}\n`);
  });
}

main().catch(console.error);

export default main;
