# 530苏打绿日 - 安全使用说明

> 本文档面向项目部署者和维护者，涵盖环境配置、数据安全、隐私保护和运维管理的完整指引。

---

## 目录

1. [部署环境要求](#1-部署环境要求)
2. [数据库安全](#2-数据库安全)
3. [环境变量配置](#3-环境变量配置)
4. [用户认证与权限](#4-用户认证与权限)
5. [数据隐私保护](#5-数据隐私保护)
6. [管理员安全](#6-管理员安全)
7. [数据备份与恢复](#7-数据备份与恢复)
8. [常见问题排查](#8-常见问题排查)

---

## 1. 部署环境要求

### 最低系统要求

| 项目 | 要求 |
|------|------|
| Node.js | >= 18.x（推荐 20.x） |
| MySQL | 5.7+ 或兼容（推荐 8.0+） |
| 内存 | >= 512MB |
| 磁盘 | >= 1GB |

### 推荐部署平台

- **生产环境**：Render / Railway / Fly.io（均支持免费方案）
- **数据库**：PlanetScale（免费 MySQL）或 自建 MySQL 8.0
- **国内部署**：腾讯云云开发 / 阿里云函数计算

### 安全前提

- 所有 HTTP 通信应通过 **HTTPS**（生产环境强制）
- 数据库不暴露公网端口，仅允许应用服务器内网访问
- 定期更新依赖：`npm audit fix`

---

## 2. 数据库安全

### 2.1 连接安全

```bash
# .env 文件中配置 DATABASE_URL
# 格式：mysql://用户名:密码@主机/数据库名
DATABASE_URL=mysql://user:password@host:3306/sodagreen_530
```

**安全要点**：
- 数据库密码长度至少 16 位，包含大小写字母、数字和特殊符号
- 为应用创建**独立数据库用户**，仅授予必要权限
- 生产环境数据库**关闭公网访问**，使用内网连接
- PlanetScale 等托管服务会自动处理 SSL，无需额外配置

### 2.2 权限最小化

```sql
-- 创建专用用户（示例）
CREATE USER 'sodagreen_app'@'%' IDENTIFIED BY '强密码';
GRANT SELECT, INSERT, UPDATE ON sodagreen_530.* TO 'sodagreen_app'@'%';
FLUSH PRIVILEGES;
```

### 2.3 数据迁移

```bash
# 首次部署时推送表结构
npm run db:push

# 生产环境推荐使用迁移模式
npm run db:generate   # 生成迁移文件
npm run db:migrate    # 执行迁移
```

**警告**：`db:push` 适合开发环境，生产环境务必使用 `db:generate` + `db:migrate`。

---

## 3. 环境变量配置

项目依赖 `.env` 文件存储敏感配置。**切勿将 .env 提交到 Git！**

### 必需变量

| 变量名 | 说明 | 安全建议 |
|--------|------|----------|
| `DATABASE_URL` | MySQL 连接字符串 | 使用强密码，限制 IP |
| `COOKIE_SECRET` | Session 加密密钥 | 随机生成 32 位以上字符串 |
| `VITE_APP_ID` | OAuth 应用 ID | 从 Kimi 开放平台获取 |
| `VITE_APP_SECRET` | OAuth 应用密钥 | **绝对保密**，不要泄露 |
| `VITE_KIMI_AUTH_URL` | OAuth 授权地址 | 确保 HTTPS |

### 生成安全密钥

```bash
# 生成 64 位随机密钥（用于 COOKIE_SECRET）
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### .gitignore 检查

确保以下文件已在 `.gitignore` 中：

```
.env
.env.local
.env.*.local
dist/
node_modules/
```

---

## 4. 用户认证与权限

### 4.1 角色体系

| 角色 | 标识 | 权限 |
|------|------|------|
| 访客 | 未登录 | 参与测试、投票、投递小纸条 |
| DFLS | `user` | 以上 + 个人记录关联 |
| 管理员 | `admin` | 以上 + 进入管理后台 + 导出数据 |

### 4.2 首次设置管理员

系统默认所有 OAuth 登录用户角色为 `user`，需要手动提升管理员：

**方法：直接操作数据库**

```sql
-- 将指定用户设为管理员
UPDATE users SET role = 'admin' WHERE unionId = '用户unionId';
```

**方法：通过已有的管理员在后台提升**

已有管理员可在管理后台的用户列表中点击用户旁的"提升为管理员"按钮。

### 4.3 OAuth 安全配置

1. 在 [Kimi 开放平台](https://portal.kimi.moonshot.cn) 注册应用
2. **回调地址**必须填写完整：`https://你的域名/api/oauth/callback`
3. 不要在前端暴露 `VITE_APP_SECRET`
4. 定期检查应用的授权回调域是否正确

---

## 5. 数据隐私保护

### 5.1 收集的数据

| 数据类型 | 用途 | 保留期限 |
|----------|------|----------|
| 昵称 | 显示在小纸条和测试结果中 | 活动结束后可清理 |
| 测试答案 | 计算恋爱脑等级 | 活动结束后可清理 |
| 投票记录 | 统计团员人气 | 活动结束后可清理 |
| 小纸条内容 | 展示在活动页面 | 活动结束后可清理 |
| OAuth 头像/名称 | 用户识别 | 随账号存在 |

### 5.2 隐私保护措施

- **小纸条支持匿名投递**：用户无需登录即可投递，昵称可随意填写
- **不收集手机号、邮箱等敏感信息**
- **Cookie 仅用于 Session**：httponly + secure + samesite
- **数据不过度保留**：建议活动结束后导出数据并清理数据库

### 5.3 数据导出合规

管理后台的导出功能仅供管理员使用，导出文件：
- 包含用户昵称，但不含 OAuth 的 unionId
- 不要在公开场合分享导出文件
- 下载后及时删除服务器上的临时文件

---

## 6. 管理员安全

### 6.1 管理后台访问控制

```
/admin 路由的权限检查：
1. 未登录用户 → 自动跳转到首页
2. 已登录但 role=user → 自动跳转到首页
3. 已登录且 role=admin → 允许访问
```

### 6.2 API 权限层级

| 接口 | 类型 | 说明 |
|------|------|------|
| `publicQuery` | 公开 | 任何人可访问 |
| `authedQuery` | 需登录 | 仅 DFLS 可访问 |
| `adminQuery` | 需管理员 | 仅 admin 角色可访问 |

管理后台所有接口（`report`、`exportNotes`、`exportQuiz`、`exportVotes`）均使用 `adminQuery`，非管理员调用会返回 403。

### 6.3 安全建议

- 管理员账号不超过 3 个
- 定期检查管理员列表
- 管理员离职/变更后及时撤销权限

---

## 7. 数据备份与恢复

### 7.1 自动备份（推荐 PlanetScale）

PlanetScale 自动提供：
- 每日自动备份
- 时间点恢复（Point-in-time restore）
- 分支管理，可安全测试变更

### 7.2 手动导出备份

```bash
# 使用 mysqldump 全量备份
mysqldump -h 主机 -u 用户名 -p sodagreen_530 > backup_$(date +%Y%m%d).sql

# 或通过管理后台导出 JSON
# 访问 /admin -> 点击"导出完整报告"
```

### 7.3 数据清理（活动结束后）

```sql
-- 清理测试数据（保留匿名统计）
TRUNCATE TABLE quiz_results;

-- 清理投票记录（保留团员票数统计）
TRUNCATE TABLE votes;

-- 保留小纸条作为纪念，或导出后清理
-- TRUNCATE TABLE notes;
```

---

## 8. 常见问题排查

### Q1: 部署后页面空白
- 检查 `npm run build` 是否成功
- 查看浏览器控制台是否有 JS 错误
- 确认 `dist/public/` 目录存在且包含 `index.html`

### Q2: 数据库连接失败
- 确认 `DATABASE_URL` 格式正确
- 检查数据库防火墙是否放行应用服务器 IP
- 确认数据库用户权限足够
- 查看 Render/服务日志中的具体错误

### Q3: OAuth 登录失败
- 检查 `VITE_APP_ID` 和 `VITE_APP_SECRET` 是否正确
- 确认回调地址填写完整（含 `https://`）
- 检查浏览器网络请求，查看 `/api/oauth/callback` 返回

### Q4: 管理后台无法访问
- 确认用户已登录（Cookie 正常）
- 在数据库中检查 `users.role` 是否为 `admin`
- 清除浏览器 Cookie 后重新登录

### Q5: 500 份小纸条已满
- 这是设计限制，可通过修改 `notes-router.ts` 中的 `limit` 值调整
- 或清理旧数据释放额度

### Q6: 安全漏洞扫描
定期运行：
```bash
npm audit          # 检查依赖漏洞
npm audit fix      # 自动修复
```

---

## 安全清单（部署前核对）

- [ ] `.env` 文件已创建且未提交到 Git
- [ ] `COOKIE_SECRET` 是随机生成的强密钥
- [ ] 数据库密码是强密码（16位+）
- [ ] 数据库未暴露公网或已限制 IP
- [ ] OAuth 回调地址使用 HTTPS
- [ ] `VITE_APP_SECRET` 未泄露
- [ ] 至少有一个管理员账号
- [ ] 已运行 `npm run db:push` 推送表结构
- [ ] 已运行 `npx tsx db/seed.ts` 初始化团员数据
- [ ] 生产环境使用 HTTPS

---

> 如有安全问题，请及时更新依赖并检查日志。本项目为 DFLS 自发纪念活动，与苏打绿官方无关。
