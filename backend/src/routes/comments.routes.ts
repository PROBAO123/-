import { Router, Request, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { dbGet, dbAll, dbRun } from '../database';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { runModeratorForComment } from '../agents/orchestrator';

const router = Router();

router.get('/post/:postId', (_req: Request, res: Response): void => {
  const comments = dbAll('SELECT * FROM comments WHERE post_id = ? ORDER BY created_at DESC', [_req.params.postId]);
  res.json(comments);
});

router.get('/pending', authMiddleware, (_req: AuthRequest, res: Response): void => {
  const comments = dbAll(
    `SELECT c.*, p.title as post_title
     FROM comments c JOIN posts p ON c.post_id = p.id
     ORDER BY c.created_at DESC`
  );
  res.json(comments);
});

router.post('/post/:postId', (req: Request, res: Response): void => {
  const { postId } = req.params;
  const { author_name, author_email, content } = req.body;

  if (!author_name || !content) {
    res.status(400).json({ error: 'author_name and content required' });
    return;
  }

  const post = dbGet('SELECT id FROM posts WHERE id = ?', [postId]);
  if (!post) {
    res.status(404).json({ error: 'Post not found' });
    return;
  }

  const id = uuid();
  dbRun(
    'INSERT INTO comments (id, post_id, author_name, author_email, content) VALUES (?, ?, ?, ?, ?)',
    [id, postId, author_name, author_email || '', content]
  );

  const comment = dbGet('SELECT * FROM comments WHERE id = ?', [id]);

  runModeratorForComment(id).catch((err) => {
    console.error('Auto-moderation failed:', err);
  });

  res.status(201).json(comment);
});

router.post('/:id/moderate', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await runModeratorForComment(req.params.id);
    const updated = dbGet('SELECT * FROM comments WHERE id = ?', [req.params.id]);
    res.json({ moderation: result, comment: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Moderation failed' });
  }
});

router.delete('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const existing = dbGet('SELECT * FROM comments WHERE id = ?', [req.params.id]);
  if (!existing) {
    res.status(404).json({ error: 'Comment not found' });
    return;
  }

  dbRun('DELETE FROM comments WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

router.post('/:id/reply', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { reply } = req.body;
  if (!reply) {
    res.status(400).json({ error: 'Reply content required' });
    return;
  }

  dbRun('UPDATE comments SET auto_reply = ? WHERE id = ?', [reply, req.params.id]);
  const updated = dbGet('SELECT * FROM comments WHERE id = ?', [req.params.id]);
  res.json(updated);
});

export default router;
