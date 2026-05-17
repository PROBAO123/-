import { NavLink, useLocation } from 'react-router-dom';

interface LayoutProps {
  user: any;
  onLogout: () => void;
  children: React.ReactNode;
}

const navItems = [
  { to: '/', icon: '📊', label: '仪表盘' },
  { to: '/posts', icon: '📝', label: '文章管理' },
  { to: '/comments', icon: '💬', label: '评论审核' },
  { to: '/agents', icon: '🤖', label: 'AI 智能体' },
];

export default function Layout({ user, onLogout, children }: LayoutProps) {
  const location = useLocation();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          🤖 Blog CMS
          <span>AI-Powered</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              <span className="icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">👤 {user?.username}</div>
          <button onClick={onLogout}>退出登录</button>
        </div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}
