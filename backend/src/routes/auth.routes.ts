import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import { dbGet, dbRun } from '../database';
import { config } from '../config';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/register', (req: Request, res: Response): void => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password required' });
    return;
  }

  const existing = dbGet('SELECT id FROM users WHERE username = ?', [username]);
  if (existing) {
    res.status(409).json({ error: 'Username already exists' });
    return;
  }

  const hashed = bcrypt.hashSync(password, 10);
  const id = uuid();
  dbRun('INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)', [
    id, username, hashed, 'admin'
  ]);

  const token = jwt.sign({ userId: id, username }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });

  res.status(201).json({ token, user: { id, username, role: 'admin' } });
});

router.post('/login', (req: Request, res: Response): void => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password required' });
    return;
  }

  const user = dbGet('SELECT * FROM users WHERE username = ?', [username]) as any;
  if (!user || !bcrypt.compareSync(password, user.password)) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  const token = jwt.sign({ userId: user.id, username: user.username }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });

  res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
});

router.get('/me', authMiddleware, (req: AuthRequest, res: Response): void => {
  const user = dbGet('SELECT id, username, role, created_at FROM users WHERE id = ?', [req.userId]) as any;
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json(user);
});

export default router;
