# 530苏打绿日 - 二十二年一刻纪念

苏打绿出道二十二周年 DFLS 自发纪念活动全栈应用。

## 功能

- **恋爱脑程度测试** - 8道灵魂拷问，5个等级评定
- **心选团员投票** - 6位团员，Pick你的最爱
- **530小纸条** - 500份限量，每人一句苏打绿歌词
- **管理后台** - 数据统计 + 一键导出（CSV/JSON）

## 技术栈

React 19 + TypeScript + Tailwind CSS + tRPC + Drizzle ORM + MySQL + OAuth 2.0

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量（复制 .env.example 为 .env 并填写）
cp .env.example .env

# 3. 推送数据库结构
npm run db:push

# 4. 初始化团员数据
npx tsx db/seed.ts

# 5. 启动开发服务器
npm run dev
# 访问 http://localhost:3000
```

## 部署

```bash
npm run build   # 构建
npm start       # 启动生产服务
```

详细部署和安全配置请参考 [SECURITY.md](./SECURITY.md)。

## 安全须知

- `.env` 文件**绝对不能**提交到 Git
- 数据库密码使用 16 位以上强密码
- 生产环境必须启用 HTTPS
- 详见 [SECURITY.md - 安全使用说明](./SECURITY.md)

## 权限说明

| 角色 | 权限 |
|------|------|
| 访客 | 参与测试、投票、投递小纸条 |
| DFLS（登录用户） | 以上 + 个人记录关联 |
| 管理员 | 以上 + 管理后台 + 数据导出 |

首次部署后需手动在数据库中将用户 role 设为 `admin`。

---

2004 - 2026 · 苏打绿出道二十二周年 · DFLS 自发纪念
# Railway deploy trigger
