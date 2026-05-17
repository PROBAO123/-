import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { dbGet, dbAll, dbRun } from '../database';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { runFullPostProcessing } from '../agents/orchestrator';

const router = Router();
router.use(authMiddleware);

router.get('/', (_req: AuthRequest, res: Response): void => {
  const posts = dbAll(
    `SELECT p.*, u.username as author_name
     FROM posts p JOIN users u ON p.author_id = u.id
     ORDER BY p.created_at DESC`
  );
  res.json(posts);
});

router.get('/:id', (req: AuthRequest, res: Response): void => {
  const post = dbGet(
    `SELECT p.*, u.username as author_name
     FROM posts p JOIN users u ON p.author_id = u.id
     WHERE p.id = ?`,
    [req.params.id]
  ) as any;

  if (!post) {
    res.status(404).json({ error: 'Post not found' });
    return;
  }

  const marketing = dbAll('SELECT * FROM marketing_copy WHERE post_id = ?', [post.id]);
  res.json({ ...post, marketing });
});

router.post('/', (req: AuthRequest, res: Response): void => {
  const { title, content, status } = req.body;

  if (!title || !content) {
    res.status(400).json({ error: 'Title and content required' });
    return;
  }

  const id = uuid();
  dbRun(
    'INSERT INTO posts (id, title, content, status, author_id) VALUES (?, ?, ?, ?, ?)',
    [id, title, content, status || 'draft', req.userId]
  );

  const post = dbGet('SELECT * FROM posts WHERE id = ?', [id]);
  res.status(201).json(post);
});

router.put('/:id', (req: AuthRequest, res: Response): void => {
  const { title, content, status } = req.body;
  const existing = dbGet('SELECT * FROM posts WHERE id = ?', [req.params.id]) as any;

  if (!existing) {
    res.status(404).json({ error: 'Post not found' });
    return;
  }

  dbRun(
    `UPDATE posts SET title = ?, content = ?, status = ?, updated_at = datetime('now')
     WHERE id = ?`,
    [title || existing.title, content || existing.content, status || existing.status, req.params.id]
  );

  const updated = dbGet('SELECT * FROM posts WHERE id = ?', [req.params.id]);
  res.json(updated);
});

router.delete('/:id', (req: AuthRequest, res: Response): void => {
  const existing = dbGet('SELECT * FROM posts WHERE id = ?', [req.params.id]);
  if (!existing) {
    res.status(404).json({ error: 'Post not found' });
    return;
  }

  dbRun('DELETE FROM posts WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

router.post('/:id/analyze', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await runFullPostProcessing(req.params.id);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Agent processing failed' });
  }
});

export default router;
