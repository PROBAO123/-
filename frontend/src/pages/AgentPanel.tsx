import { useState, useEffect } from 'react';
import { api } from '../api';

export default function AgentPanel() {
  const [posts, setPosts] = useState<any[]>([]);
  const [selectedPost, setSelectedPost] = useState('');
  const [logs, setLogs] = useState<any[]>([]);
  const [running, setRunning] = useState('');
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    api.posts.list().then(setPosts).catch(console.error);
    api.agents.logs().then(setLogs).catch(console.error);
  }, []);

  const runAgent = async (agent: string) => {
    if (!selectedPost) {
      alert('请先选择一篇文章');
      return;
    }
    setRunning(agent);
    setResult(null);
    try {
      let res;
      switch (agent) {
        case 'categorize':
          res = await api.agents.categorize(selectedPost);
          break;
        case 'seo':
          res = await api.agents.seo(selectedPost);
          break;
        case 'all':
          res = await api.agents.processAll(selectedPost);
          break;
      }
      setResult({ agent, data: res });
      const logs = await api.agents.logs();
      setLogs(logs);
    } catch (err: any) {
      alert(`${agent} 运行失败: ${err.message}`);
    } finally {
      setRunning('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>🤖 AI 智能体控制台</h2>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 16 }}>选择目标文章</h3>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <select
            value={selectedPost}
            onChange={(e) => setSelectedPost(e.target.value)}
            style={{
              flex: 1, padding: '10px 14px', border: '2px solid var(--border)',
              borderRadius: 'var(--radius)', fontSize: 15,
            }}
          >
            <option value="">-- 选择文章 --</option>
            {posts.map((p: any) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.status})
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <button
            className="btn btn-primary"
            onClick={() => runAgent('all')}
            disabled={running !== '' || !selectedPost}
          >
            {running === 'all' ? '⏳ 运行中...' : '🚀 运行全部智能体'}
          </button>
          <button
            className="btn btn-outline"
            onClick={() => runAgent('categorize')}
            disabled={running !== '' || !selectedPost}
          >
            {running === 'categorize' ? '⏳ 运行中...' : '🏷️ 仅分类器'}
          </button>
          <button
            className="btn btn-outline"
            onClick={() => runAgent('seo')}
            disabled={running !== '' || !selectedPost}
          >
            {running === 'seo' ? '⏳ 运行中...' : '📢 仅营销文案'}
          </button>
        </div>
      </div>

      {result && (
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>
            {result.agent === 'all' ? '🎯 全部分析结果' :
             result.agent === 'categorize' ? '🏷️ 分类器结果' : '📢 营销文案结果'}
          </h3>
          <pre style={{
            background: '#1e293b', color: '#e2e8f0', padding: 20,
            borderRadius: 'var(--radius)', overflow: 'auto', maxHeight: 500,
            fontSize: 13, lineHeight: 1.6,
          }}>
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: 16 }}>📋 Agent 运行历史</h3>
        {logs.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>暂无运行记录</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>智能体</th>
                  <th>目标</th>
                  <th>输出</th>
                  <th>耗时</th>
                  <th>时间</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log: any) => (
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
                    <td style={{ fontSize: 13, maxWidth: 200 }}>{log.input_summary}</td>
                    <td style={{ fontSize: 13 }}>{log.output_summary}</td>
                    <td style={{ fontSize: 12 }}>{log.duration_ms}ms</td>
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
