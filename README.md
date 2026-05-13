# 项目概述

Toolbox 是一个在线工具箱项目，使用 pnpm workspace 管理多个前端应用和部署配置。

当前对外保留两个工具：

- JSON For You：完整的 JSON 可视化、对比、表格视图、校验和 jq 处理工具，作为静态子应用挂载在 `/tools/json-for-you/`。
- Raffle：幸运抽奖工具，支持粘贴名单、CSV/TXT 上传、一次性抽奖和多轮抽奖，集成在 Portal 主应用内。

# 目录结构

```text
.
├── apps/
│   ├── portal/              # Vite + React 主入口，负责工具首页和 Raffle
│   └── json-for-you/        # Next.js JSON For You 子应用
├── packages/
│   └── shared-config/       # 共享配置包预留位置
├── scripts/
│   └── aggregate-dist.mjs   # 聚合 portal 与 json-for-you 构建产物
├── src/
│   └── worker/index.ts      # Cloudflare Worker API 入口
├── dist/                    # 生产静态产物，由 pnpm build 生成
├── package.json             # 根项目脚本
├── pnpm-workspace.yaml      # pnpm workspace 配置
└── wrangler.jsonc           # Cloudflare Workers 部署配置
```

# 运行架构

生产形态是 Cloudflare Worker + Static Assets。

- `apps/portal` 构建后输出到 `apps/portal/dist`，聚合到根目录 `dist/`，作为站点首页。
- `apps/json-for-you` 以静态嵌入模式构建，输出后聚合到 `dist/tools/json-for-you/`。
- `src/worker/index.ts` 负责 `/api/*` 请求，目前提供 `/api/health`。
- `wrangler.jsonc` 配置 `dist/` 为静态资产目录，并对 `/api/*` 启用 Worker 优先处理。
- 前端路由由静态资产的 SPA fallback 支持。

# 开发环境

环境要求：

- Node.js
- pnpm 10.x

安装依赖：

```bash
pnpm install
```

启动开发环境：

```bash
pnpm dev
```

常用验证命令：

```bash
pnpm --filter @toolbox/portal test
pnpm --filter json4u exec vitest run __tests__/layout.test.ts
```

Portal 主应用位于 `apps/portal`，工具注册入口是 `apps/portal/src/data/tools.ts`。

# 生产环境

构建生产产物：

```bash
pnpm build
```

构建流程：

1. 构建 `@toolbox/portal`。
2. 以静态嵌入模式构建 `json4u`，基础路径为 `/tools/json-for-you`。
3. 运行 `scripts/aggregate-dist.mjs`，重新生成根目录 `dist/`。

本地预览生产形态：

```bash
pnpm exec wrangler dev --local --port 8787
```

该命令会读取 `wrangler.jsonc`，在本地启动 Cloudflare Worker + Static Assets 环境：

- 静态资源来自已经生成的 `dist/`。
- `/api/*` 请求由 `src/worker/index.ts` 处理。
- 适合在部署前检查生产构建产物和 Worker 路由。
- 不提供源码热更新；修改代码后需要重新执行 `pnpm build`。

日常开发应使用 `pnpm dev`，生产形态本地检查再使用 `pnpm exec wrangler dev --local --port 8787`。

也可以使用项目脚本：

```bash
pnpm cf:preview
```

本地检查 Cloudflare 部署配置：

```bash
pnpm cf:dry-run
```

本地直接部署：

```bash
pnpm deploy
```

通过 GitHub 连接 Cloudflare 自动部署：

1. 将仓库推送到 GitHub。
2. 在 Cloudflare Dashboard 进入 Workers & Pages。
3. 选择连接 GitHub 仓库。
4. 选择该项目仓库和生产分支。
5. 使用以下构建配置：

```text
Framework preset: None / Custom
Root directory: /
Build command: pnpm install --frozen-lockfile && pnpm build
Deploy command: pnpm deploy:worker
```

Cloudflare 会在构建阶段生成 `dist/`，再根据 `wrangler.jsonc` 发布 Worker 和 Static Assets。

上传 GitHub 时不要提交本地产物和缓存目录；根目录 `.gitignore` 已排除 `node_modules/`、`dist/`、`.wrangler/`、`.next/`、`out/` 和 TypeScript 增量文件。
