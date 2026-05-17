import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function PostsList() {
  const [posts, setPosts] = useState<any[]>([]);
  const navigate = useNavigate();

  const loadPosts = () => {
    api.posts.list().then(setPosts).catch(console.error);
  };

  useEffect(() => { loadPosts(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除这篇文章？')) return;
    await api.posts.delete(id);
    loadPosts();
  };

  const handleAnalyze = async (id: string) => {
    try {
      await api.posts.analyze(id);
      alert('AI 分析完成！刷新查看结果。');
      loadPosts();
    } catch (err: any) {
      alert('AI 分析失败: ' + err.message);
    }
  };

  const getTagClass = (tag: string) => {
    if (/前端|react|vue|css|html|js|javascript|typescript|ui/i.test(tag)) return 'tag-frontend';
    if (/后端|node|api|server|database|sql|微服务|docker/i.test(tag)) return 'tag-backend';
    if (/ai|ml|机器|深度|神经|模型|算法/i.test(tag)) return 'tag-ai';
    if (/技术|devops|架构|性能|安全/i.test(tag)) return 'tag-tech';
    return 'tag-default';
  };

  return (
    <div>
      <div className="page-header">
        <h2>📝 文章管理</h2>
        <button className="btn btn-primary" onClick={() => navigate('/posts/new')}>
          + 新建文章
        </button>
      </div>

      {posts.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📝</div>
          <h3>还没有文章</h3>
          <p>点击"新建文章"开始创作，然后让 AI 智能体帮你自动分类和生成营销文案。</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>标题</th>
                  <th>标签</th>
                  <th>状态</th>
                  <th>AI 摘要</th>
                  <th>时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post: any) => {
                  const tags: string[] = JSON.parse(post.tags || '[]');
                  const categories: string[] = JSON.parse(post.categories || '[]');
                  return (
                    <tr key={post.id}>
                      <td style={{ maxWidth: 240 }}>
                        <div style={{ fontWeight: 600, marginBottom: 2 }}>{post.title}</div>
                        {categories.length > 0 && (
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                            {categories.join(' · ')}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                          {tags.length > 0
                            ? tags.map((t: string) => (
                                <span key={t} className={`tag ${getTagClass(t)}`}>{t}</span>
                              ))
                            : <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>未分类</span>}
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-${post.status}`}>{post.status}</span>
                      </td>
                      <td style={{ maxWidth: 200, fontSize: 13, color: 'var(--text-secondary)' }}>
                        {post.summary || '点击 AI 分析生成摘要'}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {new Date(post.created_at).toLocaleDateString('zh-CN')}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button className="btn btn-outline btn-sm" onClick={() => navigate(`/posts/${post.id}/edit`)}>
                            编辑
                          </button>
                          <button className="btn btn-outline btn-sm" onClick={() => handleAnalyze(post.id)}>
                            🤖 AI分析
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(post.id)}>
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
