import { useState, useEffect } from 'react';
import { api } from '../api';

export default function CommentModeration() {
  const [comments, setComments] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>('all');

  const loadComments = () => {
    api.comments.listAll().then(setComments).catch(console.error);
  };

  useEffect(() => { loadComments(); }, []);

  const handleModerate = async (id: string) => {
    try {
      await api.comments.moderate(id);
      loadComments();
    } catch (err: any) {
      alert('审核失败: ' + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除这条评论？')) return;
    await api.comments.delete(id);
    loadComments();
  };

  const filtered = filter === 'all'
    ? comments
    : comments.filter((c: any) => c.status === filter);

  const getSentimentEmoji = (label: string) => {
    switch (label) {
      case 'positive': return '😊';
      case 'negative': return '😞';
      case 'toxic': return '🚫';
      default: return '😐';
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>💬 评论审核</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', 'pending', 'approved', 'flagged', 'spam'].map((s) => (
            <button
              key={s}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter(s)}
            >
              {s === 'all' ? '全部' :
               s === 'pending' ? '待审核' :
               s === 'approved' ? '已通过' :
               s === 'flagged' ? '已标记' : '垃圾'}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="icon">💬</div>
            <h3>暂无评论</h3>
            <p>当有读者在文章下留言时，Moderator Agent 会自动进行情感分析。</p>
          </div>
        ) : (
          filtered.map((c: any) => (
            <div key={c.id} className="comment-item" style={{ padding: '16px 24px' }}>
              <div className="comment-header">
                <div>
                  <span className="comment-author">{c.author_name}</span>
                  <span className="comment-meta" style={{ marginLeft: 12 }}>
                    📄 {c.post_title || '未知文章'}
                  </span>
                  <span className="comment-meta" style={{ marginLeft: 12 }}>
                    🕐 {new Date(c.created_at).toLocaleString('zh-CN')}
                  </span>
                </div>
                <span className={`badge badge-${c.status}`}>{c.status}</span>
              </div>

              <div className="comment-content">{c.content}</div>

              {c.sentiment_label && (
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  {getSentimentEmoji(c.sentiment_label)} 情感: {c.sentiment_label}
                  {c.sentiment_score != null && ` (${c.sentiment_score > 0 ? '+' : ''}${c.sentiment_score.toFixed(2)})`}
                  {c.moderation_note && ` — ${c.moderation_note}`}
                </div>
              )}

              {c.auto_reply && (
                <div className="auto-reply">
                  <div className="reply-label">🤖 AI 自动回复建议:</div>
                  {c.auto_reply}
                </div>
              )}

              <div className="comment-actions" style={{ marginTop: 8 }}>
                {c.status === 'pending' && (
                  <button className="btn btn-primary btn-sm" onClick={() => handleModerate(c.id)}>
                    🤖 AI 审核
                  </button>
                )}
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>
                  删除
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
