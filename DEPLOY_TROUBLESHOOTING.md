# 530苏打绿日 · 部署踩坑总结

> 本文档记录本次项目从开发到部署的全过程中遇到的所有问题及解决方案，供后续参考。

---

## 目录

- [一、技术选型弯路](#一技术选型弯路)
- [二、数据库配置](#二数据库配置)
- [三、后端环境变量崩溃](#三后端环境变量崩溃)
- [四、ESM 模块兼容性问题](#四esm-模块兼容性问题)
- [五、静态文件路径问题](#五静态文件路径问题)
- [六、Git 推送问题汇总](#六git-推送问题汇总)
- [七、Railway 平台问题](#七railway-平台问题)
- [八、前端代码修改教训](#八前端代码修改教训)
- [九、最终成功配置](#九最终成功配置)
- [十、经验总结](#十经验总结)

---

## 一、技术选型弯路

### 弯路 1：PlanetScale 中国地区不可用

**问题**：Render 检测到当前地区是中国，提示 PlanetScale 不可用。

**解决**：改用 **TiDB Cloud**（PingCAP 出品，兼容 MySQL，新加坡节点国内可访问）。

**教训**：
- 选择服务前先确认在中国地区是否可用
- TiDB Cloud Starter（原 Serverless）是免费且中国可访问的替代方案

---

### 弯路 2：TiDB Cloud 界面更新

**问题**：网上教程写的 "Create Serverless"，实际界面已经改成 **"Starter"**，找不到 Serverless 选项。

**解决**：Starter 就是原来的 Serverless，功能完全一样。

**教训**：云服务界面经常更新，以实际看到的为准，不要被旧教程误导。

---

### 弯路 3：Region 选择

**问题**：不知道选哪个 Region。

**解决**：选择 **Singapore (ap-southeast-1)**，阿里云节点，离中国最近。

**教训**：
- 海外服务选 Region 优先选新加坡/东京/首尔
- 不要选美国或欧洲节点，国内访问慢

---

## 二、数据库配置

### 弯路 4：DATABASE_URL 组装

**问题**：TiDB Cloud 给的连接信息是分开的（Host、Port、User、Password），不知道怎么拼成完整 URL。

**解决**：
```
mysql://用户名:密码@Host:4000/数据库名?ssl={"rejectUnauthorized":true}
```

**示例**：
```
mysql://3hm3dD646ByLCJo.root:xIClDaUUb3wk6gnH@gateway01.ap-southeast-1.prod.alicloud.tidbcloud.com:4000/sodagreen?ssl={"rejectUnauthorized":true}
```

**教训**：
- TiDB Cloud Port 是 **4000**（不是默认 3306）
- SSL 参数必须加，TiDB Cloud 强制 SSL

---

## 三、后端环境变量崩溃

### 弯路 5：Missing required environment variable: APP_ID

**问题**：Railway 部署后反复崩溃，报错 `Missing required environment variable: APP_ID`。

**原因**：`api/lib/env.ts` 中的 `required()` 函数在 `NODE_ENV=production` 时，如果环境变量不存在会直接 `throw new Error()` 导致启动失败。

**原代码（有问题的）**：
```typescript
function required(name: string): string {
  const value = process.env[name];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}
```

**修复后**：
```typescript
function envVar(name: string): string {
  return process.env[name] ?? "";
}
```

**教训**：
- 生产代码不要对环境变量做 `throw` 处理
- 即使有变量缺失，也应该让服务先启动，变量缺失时再处理

---

### 弯路 6：不知道需要哪些环境变量

**问题**：一开始以为只需要 `DATABASE_URL`，实际上后端需要 6 个变量。

**完整变量清单**：

| 变量名 | 说明 |
|--------|------|
| `DATABASE_URL` | TiDB Cloud 连接字符串 |
| `APP_ID` | OAuth App ID |
| `APP_SECRET` | OAuth App Secret |
| `KIMI_AUTH_URL` | https://auth.kimi.com |
| `KIMI_OPEN_URL` | https://open.kimi.com |
| `OWNER_UNION_ID` | 管理员 Union ID |

**教训**：看 `api/lib/env.ts` 文件，里面 `required()` 或 `envVar()` 调用了哪些变量，就是需要配置的。

---

## 四、ESM 模块兼容性问题

### 弯路 7：__dirname is not defined in ES module scope

**问题**：修复静态文件路径时用了 `__dirname || ""`，但项目 `package.json` 设置了 `"type": "module"`，`__dirname` 在 ESM 下不存在。

**报错**：
```
ReferenceError: __dirname is not defined in ES module scope
```

**修复**：使用 ESM 兼容方式：
```typescript
import { fileURLToPath } from "url";
const currentDir = path.dirname(fileURLToPath(import.meta.url));
```

**教训**：
- `"type": "module"` 的项目不能用 `__dirname` 和 `require()`
- 要用 `import.meta.url` + `fileURLToPath()` 替代

---

## 五、静态文件路径问题

### 弯路 8：serveStaticFiles 找不到 dist/public

**问题**：`import.meta.dirname` 在 Railway 构建后的环境中为 `undefined`，导致路径解析失败。

**报错**：
```
TypeError [ERR_INVALID_ARG_TYPE]: The "paths[0]" argument must be of type string. Received undefined
```

**修复**：多路径fallback搜索：
```typescript
const possiblePaths = [
  path.resolve(currentDir, "../dist/public"),
  path.resolve(process.cwd(), "dist/public"),
  path.resolve(process.cwd(), "../dist/public"),
  "/app/dist/public",
];

let distPath = possiblePaths[0];
for (const p of possiblePaths) {
  if (fs.existsSync(p)) {
    distPath = p;
    break;
  }
}
```

**教训**：
- 构建后的路径和开发时不一样，要多试几个可能的路径
- 用 `fs.existsSync()` 验证路径是否存在

---

## 六、Git 推送问题汇总

### 弯路 9：PowerShell 执行策略阻止

**问题**：Windows PowerShell 默认禁止执行脚本。

**报错**：
```
无法加载文件 profile.ps1，因为在此系统上禁止运行脚本
```

**解决**：在 VS Code 终端切换为 Command Prompt 或 Git Bash。

**教训**：Windows 用户优先用 CMD 或 Git Bash，避免 PowerShell 权限问题。

---

### 弯路 10：Git 未配置用户名邮箱

**报错**：
```
Please tell me who you are.
Run git config --global user.email "you@example.com"
```

**解决**：
```bash
git config --global user.email "你的邮箱"
git config --global user.name "你的名字"
```

---

### 弯路 11：git remote 地址错误

**问题**：remote URL 用了占位符 `你的用户名`，没改成真实用户名。

**报错**：
```
fatal: repository 'https://github.com/你的用户名/sodagreen-530.git/' not found
```

**解决**：
```bash
git remote set-url origin https://github.com/wadaong/sodagreen.git
git push -u origin main
```

---

### 弯路 12：Git 分支 detached

**报错**：
```
HEAD detached from e3900be
```

**解决**：
```bash
git checkout main
```

---

### 弯路 13：推送超时

**报错**：
```
fatal: unable to access 'https://github.com/...': Failed to connect to github.com port 443
```

**解决**：重试、换网络、或用 SSH 方式。

---

## 七、Railway 平台问题

### 弯路 14：构建缓存

**问题**：推送代码后 Railway 仍然用旧代码运行。

**解决**：Deployments → ... → **Redeploy (without cache)**

---

### 弯路 15：Plan 选择

**问题**：创建 Service 时可能误选付费 Plan。

**解决**：确保选择 **Free** 计划。

---

### 弯路 16：URL 不显示

**问题**：部署成功后找不到访问地址。

**解决**：Settings → **Generate Domain**

---

## 八、前端代码修改教训

### 弯路 17：JSX 结构破坏

**问题**：改歌词时删掉了外层 `<div>`，导致 JSX 语法错误、构建失败。

**错误做法**：只保留了 `<p>` 标签，删除了包裹的 `<div className="relative...">`。

**正确做法**：只替换 `<p>` 标签内的文本内容，外层结构不动。

**教训**：
- 改 React 组件时，只改内容不要动结构
- 每个开标签必须有对应的闭标签
- 不确定时用 VS Code 的格式化功能检查语法

---

## 九、最终成功配置

### Railway 环境变量

| 变量名 | 值 |
|--------|-----|
| `DATABASE_URL` | `mysql://...tidbcloud.com:4000/sodagreen?ssl={"rejectUnauthorized":true}` |
| `APP_ID` | `19e6492f-88a2-8a31-8000-0000a76f9ec3` |
| `APP_SECRET` | `lM3nGcImYFL1euthpmWnjNn15ubCHhOe` |
| `KIMI_AUTH_URL` | `https://auth.kimi.com` |
| `KIMI_OPEN_URL` | `https://open.kimi.com` |
| `OWNER_UNION_ID` | `ct5svgmgi3pq6blmgrt0` |

### 关键修复文件

1. `api/lib/env.ts` — 去掉 `throw`，用容错读取
2. `api/lib/vite.ts` — ESM 兼容 + 多路径 fallback

### 部署地址

```
https://sodagreen-production.up.railway.app
```

---

## 十、经验总结

| 方面 | 建议 |
|------|------|
| **数据库** | 中国用户优先 TiDB Cloud (Singapore)，避开 PlanetScale |
| **环境变量** | 代码里不要 `throw`，用 `?? ""` 容错 |
| **ESM 兼容** | 不用 `__dirname`，用 `fileURLToPath(import.meta.url)` |
| **静态文件** | 多路径 fallback + `fs.existsSync()` 验证 |
| **Git** | 用 CMD 不用 PowerShell，配置好用户名邮箱 |
| **推送** | 网络不好就重试，或用 `--force` |
| **Railway** | 缓存问题用 Redeploy without cache |
| **改代码** | 只改内容不动结构，保持 JSX 完整 |

---

> 本项目为 DFLS 自发纪念活动，与苏打绿官方无关。
