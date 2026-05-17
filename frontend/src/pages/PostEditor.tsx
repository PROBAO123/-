import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';

export default function PostEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [agentResult, setAgentResult] = useState<any>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (id) {
      setLoading(true);
      api.posts.get(id)
        .then((post) => {
          setTitle(post.title);
          setContent(post.content);
          if (post.tags) {
            setAgentResult({
              categorizer: {
                tags: JSON.parse(post.tags || '[]'),
                categories: JSON.parse(post.categories || '[]'),
                summary: post.summary,
                seoTitle: post.seo_title,
                seoDescription: post.seo_description,
                seoKeywords: JSON.parse(post.seo_keywords || '[]'),
              },
              seo: post.marketing ? { platforms: post.marketing } : null,
            });
          }
        })
        .catch((err) => { setMessage('加载失败: ' + err.message); })
        .finally(() => { setLoading(false); });
    }
  }, [id]);

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      setMessage('标题和内容不能为空');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      let post;
      if (id) {
        post = await api.posts.update(id, { title, content });
      } else {
        post = await api.posts.create({ title, content, status: 'draft' });
      }
      setMessage('保存成功！');
      if (!id) {
        navigate(`/posts/${post.id}/edit`, { replace: true });
      }
    } catch (err: any) {
      setMessage('保存失败: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRunAgents = async () => {
    const postId = id;
    if (!postId) {
      setMessage('请先保存文章再运行 AI 智能体');
      return;
    }
    setMessage('AI 智能体分析中...');
    try {
      const result = await api.agents.processAll(postId);
      setAgentResult(result);
      setMessage('AI 分析完成！标签、摘要和营销文案已生成。');
    } catch (err: any) {
      setMessage('AI 分析失败: ' + err.message);
    }
  };

  if (loading) {
    return <div className="loading-screen"><div className="spinner" /></div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>{id ? '✏️ 编辑文章' : '✏️ 新建文章'}</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline" onClick={handleSave} disabled={saving}>
            {saving ? '保存中...' : '💾 保存草稿'}
          </button>
          {id && (
            <button className="btn btn-primary" onClick={handleRunAgents}>
              🤖 运行 AI 智能体
            </button>
          )}
        </div>
      </div>

      {message && (
        <div className={`alert ${message.includes('失败') ? 'alert-error' : 'alert-success'}`}>
          {message}
        </div>
      )}

      <div className="editor-wrap">
        <div className="form-group">
          <label>文章标题</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入文章标题..."
          />
        </div>

        <div className="form-group">
          <label>文章内容 (支持 Markdown)</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="开始写作... 支持 Markdown 格式"
          />
        </div>
      </div>

      {agentResult && (
        <div className="agent-results">
          <h3>🤖 AI 智能体分析结果</h3>

          {agentResult.categorizer && (
            <div className="card">
              <h4 style={{ marginBottom: 12 }}>🏷️ Categorizer Agent — 标签与分类</h4>

              <div className="result-block">
                <div className="result-label">标签</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {agentResult.categorizer.tags?.map((t: string) => (
                    <span key={t} className="tag tag-tech">{t}</span>
                  ))}
                </div>
              </div>

              <div className="result-block">
                <div className="result-label">分类</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {agentResult.categorizer.categories?.map((c: string) => (
                    <span key={c} className="tag tag-ai">{c}</span>
                  ))}
                </div>
              </div>

              <div className="result-block">
                <div className="result-label">AI 摘要</div>
                <div>{agentResult.categorizer.summary}</div>
              </div>

              <div className="result-block">
                <div className="result-label">SEO 标题</div>
                <div>{agentResult.categorizer.seoTitle}</div>
              </div>

              <div className="result-block">
                <div className="result-label">SEO 描述</div>
                <div>{agentResult.categorizer.seoDescription}</div>
              </div>

              <div className="result-block">
                <div className="result-label">SEO 关键词</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {agentResult.categorizer.seoKeywords?.map((k: string) => (
                    <span key={k} className="tag tag-default">{k}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {agentResult.seo?.platforms && agentResult.seo.platforms.length > 0 && (
            <div className="card">
              <h4 style={{ marginBottom: 12 }}>📢 SEO & Marketing Agent — 多平台分发文案</h4>
              <div className="platform-cards">
                {agentResult.seo.platforms.map((pc: any, i: number) => (
                  <div key={i} className="platform-card">
                    <div className="platform-name">{pc.platform}</div>
                    <div className="platform-content">{pc.content}</div>
                    {pc.hashtags && pc.hashtags.length > 0 && (
                      <div className="platform-hashtags">
                        {pc.hashtags.map((h: string) => (
                          <span key={h} className="tag tag-frontend">{h}</span>
                        ))}
                      </div>
                    )}
                    <div className="platform-meta">
                      {pc.characterCount} 字 · 最佳发布: {pc.bestPublishTime}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
