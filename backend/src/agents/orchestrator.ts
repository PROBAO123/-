import { v4 as uuid } from 'uuid';
import { dbGet, dbAll, dbRun } from '../database';
import { categorize } from './categorizer';
import { generateMarketingCopy } from './seo-marketing';
import { moderate } from './moderator';
import type { CategorizerOutput } from './categorizer';
import type { SeoMarketingOutput } from './seo-marketing';
import type { ModeratorOutput } from './moderator';

function logAgentRun(
  agentType: string,
  targetId: string,
  inputSummary: string,
  outputSummary: string,
  tokensUsed: number,
  costEstimate: number,
  durationMs: number
): void {
  dbRun(
    `INSERT INTO agent_logs (id, agent_type, target_id, input_summary, output_summary, tokens_used, cost_estimate, duration_ms)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [uuid(), agentType, targetId, inputSummary, outputSummary, tokensUsed, costEstimate, durationMs]
  );
}

export async function runCategorizerForPost(postId: string): Promise<CategorizerOutput> {
  const post = dbGet('SELECT * FROM posts WHERE id = ?', [postId]) as any;
  if (!post) throw new Error('Post not found');

  const result = await categorize({ title: post.title, content: post.content });

  dbRun(
    `UPDATE posts SET
      tags = ?, categories = ?, summary = ?,
      seo_title = ?, seo_description = ?, seo_keywords = ?,
      updated_at = datetime('now')
     WHERE id = ?`,
    [
      JSON.stringify(result.tags),
      JSON.stringify(result.categories),
      result.summary,
      result.seoTitle,
      result.seoDescription,
      JSON.stringify(result.seoKeywords),
      postId,
    ]
  );

  logAgentRun('categorizer', postId, post.title, `Tags: ${result.tags.join(', ')}`, 0, 0, 0);
  return result;
}

export async function runSeoMarketingForPost(postId: string): Promise<SeoMarketingOutput> {
  const post = dbGet('SELECT * FROM posts WHERE id = ?', [postId]) as any;
  if (!post) throw new Error('Post not found');

  const tags: string[] = JSON.parse(post.tags || '[]');
  const categories: string[] = JSON.parse(post.categories || '[]');

  const result = await generateMarketingCopy({
    title: post.title,
    summary: post.summary || '',
    tags,
    categories,
    blogName: 'My Tech Blog',
  });

  dbRun('DELETE FROM marketing_copy WHERE post_id = ?', [postId]);

  for (const pc of result.platforms) {
    dbRun(
      'INSERT INTO marketing_copy (id, post_id, platform, content, character_count) VALUES (?, ?, ?, ?, ?)',
      [uuid(), postId, pc.platform, pc.content, pc.characterCount]
    );
  }

  logAgentRun('seo-marketing', postId, post.title, `${result.platforms.length} platforms`, 0, 0, 0);
  return result;
}

export async function runModeratorForComment(commentId: string): Promise<ModeratorOutput> {
  const comment = dbGet('SELECT * FROM comments WHERE id = ?', [commentId]) as any;
  if (!comment) throw new Error('Comment not found');

  const post = dbGet('SELECT * FROM posts WHERE id = ?', [comment.post_id]) as any;
  if (!post) throw new Error('Post not found');

  const recentComments = dbAll(
    'SELECT content FROM comments WHERE post_id = ? AND id != ? ORDER BY created_at DESC LIMIT 5',
    [comment.post_id, commentId]
  ).map((r: any) => r.content);

  const result = await moderate({
    commentText: comment.content,
    commentAuthor: comment.author_name,
    articleTitle: post.title,
    articleSummary: post.summary || '',
    recentComments,
  });

  let newStatus: string;
  switch (result.action) {
    case 'delete':
      newStatus = 'deleted';
      break;
    case 'spam':
      newStatus = 'spam';
      break;
    case 'flag':
      newStatus = 'flagged';
      break;
    default:
      newStatus = 'approved';
  }

  dbRun(
    `UPDATE comments SET
      status = ?, sentiment_score = ?, sentiment_label = ?,
      auto_reply = ?, moderation_note = ?
     WHERE id = ?`,
    [newStatus, result.sentimentScore, result.sentimentLabel, result.autoReply, result.reason, commentId]
  );

  logAgentRun('moderator', commentId, comment.content.slice(0, 100), result.action, 0, 0, 0);
  return result;
}

export async function runFullPostProcessing(postId: string): Promise<{
  categorizer: CategorizerOutput;
  seo: SeoMarketingOutput;
}> {
  const categorizer = await runCategorizerForPost(postId);
  const seo = await runSeoMarketingForPost(postId);
  return { categorizer, seo };
}
