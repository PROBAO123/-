import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import {
  runCategorizerForPost,
  runSeoMarketingForPost,
  runFullPostProcessing,
} from '../agents/orchestrator';
import { dbAll } from '../database';

const router = Router();
router.use(authMiddleware);

router.post('/categorize/:postId', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await runCategorizerForPost(req.params.postId);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/seo/:postId', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await runSeoMarketingForPost(req.params.postId);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/process-all/:postId', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await runFullPostProcessing(req.params.postId);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/logs', (_req: AuthRequest, res: Response): void => {
  const logs = dbAll('SELECT * FROM agent_logs ORDER BY created_at DESC LIMIT 50');
  res.json(logs);
});

export default router;
