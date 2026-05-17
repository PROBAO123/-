import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { dbGet, dbAll, dbRun, dbExec } from './database';
import { config } from './config';

export function seedAdminUser(): void {
  const existing = dbGet('SELECT id FROM users LIMIT 1');
  if (existing) return;

  const hashed = bcrypt.hashSync(config.admin.password, 10);
  dbRun('INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)', [
    uuid(), config.admin.username, hashed, 'admin'
  ]);
  console.log(`👤 Default admin created: ${config.admin.username} / ${config.admin.password}`);
}

export function seedSampleData(): void {
  const admin = dbGet('SELECT * FROM users LIMIT 1') as any;
  if (!admin) {
    console.log('No admin user found. Run seedAdminUser first.');
    return;
  }

  const postCount = dbGet('SELECT COUNT(*) as count FROM posts') as any;
  if (postCount.count > 0) {
    console.log('Sample data already exists, skipping seed.');
    return;
  }

  const samplePosts = [
    {
      title: '深入理解 React 18 的并发特性与 Suspense',
      content: `React 18 引入了并发渲染机制，这是 React 自 Hooks 以来最重要的架构升级。\n\n## 什么是并发渲染？\n\n并发渲染不是让 React 变得更快，而是让 React 更智能地调度更新。传统的同步渲染一旦开始就无法中断，而并发渲染允许 React 在渲染过程中"暂停"并让出主线程给更高优先级的更新。\n\n## Suspense 的新角色\n\n在 React 18 中，Suspense 不再仅仅用于代码分割。它现在可以作为数据获取的边界，与并发特性紧密配合。\n\n## Transitions 的理解\n\nuseTransition 和 startTransition 是并发模式的核心 API。它们允许你将某些更新标记为"过渡"，从而保持 UI 的响应性。`,
    },
    {
      title: '构建高性能 Node.js 微服务的最佳实践',
      content: `微服务架构在现代后端开发中越来越流行。本文将分享我们在生产环境中构建 Node.js 微服务的经验。\n\n## 服务拆分原则\n\n按业务领域拆分，而不是按技术层拆分。每个微服务应该拥有自己的数据存储。\n\n## 通信模式\n\n同步通信使用 gRPC，异步通信使用消息队列。不要用 HTTP 调用链形成分布式单体。\n\n## 可观测性\n\n日志、指标、追踪三者缺一不可。推荐使用 OpenTelemetry 作为统一的观测方案。`,
    },
  ];

  for (const p of samplePosts) {
    dbRun('INSERT INTO posts (id, title, content, status, author_id) VALUES (?, ?, ?, ?, ?)', [
      uuid(), p.title, p.content, 'published', admin.id
    ]);
  }

  console.log(`📝 Seeded ${samplePosts.length} sample posts`);
}

if (require.main === module) {
  console.log('Seed complete');
}
