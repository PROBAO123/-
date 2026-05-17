import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState({ posts: 0, published: 0, comments: 0, flagged: 0 });
  const [agentLogs, setAgentLogs] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.posts.list(),
      api.comments.listAll(),
      api.agents.logs(),
    ]).then(([posts, comments, logs]) => {
      setStats({
        posts: posts.length,
        published: posts.filter((p: any) => p.status === 'published').length,
        comments: comments.length,
        flagged: comments.filter((c: any) => c.status === 'flagged' || c.status === 'spam').length,
      });
      setAgentLogs(logs.slice(0, 10));
    }).catch(console.error);
  }, []);

  return (
    <div>
      <div className="page-header">
        <h2>📊 仪表盘</h2>
        <button className="btn btn-primary" onClick={() => navigate('/posts/new')}>
          + 新建文章
        </button>
      </div>

      <div className="ai-panel">
        <h3>🤖 三智能体协同系统</h3>
        <p>
          <strong>Categorizer Agent</strong> — 自动生成标签、分类、SEO 元数据 |
          <strong> SEO & Marketing Agent</strong> — 多平台分发文案生成 |
          <strong> Moderator Agent</strong> — 实时评论情感分析与审核
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.posts}</div>
          <div className="stat-label">总文章数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.published}</div>
          <div className="stat-label">已发布</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.comments}</div>
          <div className="stat-label">总评论</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: stats.flagged > 0 ? 'var(--danger)' : 'var(--success)' }}>
            {stats.flagged}
          </div>
          <div className="stat-label">待处理</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 16 }}>📋 最近 Agent 活动</h3>
        {agentLogs.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🤖</div>
            <h3>暂无 Agent 活动记录</h3>
            <p>创建文章并运行 AI 智能体后，这里会显示活动日志。</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>智能体</th>
                  <th>目标</th>
                  <th>输出</th>
                  <th>时间</th>
                </tr>
              </thead>
              <tbody>
                {agentLogs.map((log: any) => (
                  <tr key={log.id}>
                    <td>
                      <span className="badge" style={{
                        background: log.agent_type === 'categorizer' ? '#dbeafe' :
                                    log.agent_type === 'seo-marketing' ? '#fce7f3' : '#d1fae5',
                        color: log.agent_type === 'categorizer' ? '#1e40af' :
                               log.agent_type === 'seo-marketing' ? '#9d174d' : '#065f46'
                      }}>
                        {log.agent_type}
                      </span>
                    </td>
                    <td style={{ fontSize: 13 }}>{log.input_summary}</td>
                    <td style={{ fontSize: 13 }}>{log.output_summary}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {new Date(log.created_at).toLocaleString('zh-CN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
