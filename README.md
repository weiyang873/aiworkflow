# 企业AI本体设计器

基于 `Vite + React + TypeScript + Tailwind CSS` 的前端教学应用，配合 Cloudflare Pages Functions 同域代理调用 DeepSeek。界面和交互按 `ontology-designer.jsx` prototype 迁移，实现四步流程：

- Step 1：流程拆解
- Step 2：识别业务对象与关系
- Step 3：动作配置
- Step 4：本体架构总览（3D追溯）

## 特性

- 前端不直连 DeepSeek，统一通过 `/api/extract` 代理
- 不使用数据库、localStorage、sessionStorage、cookie
- 所有状态只保存在 React state，刷新页面即清空
- 关系会自动派生源对象动作
- 动作按对象分组配置独立的数据、逻辑和权限
- 使用 CSS 3D transforms + SVG overlay 实现三层平台和追溯动画
- 内置“某消费电子企业售后服务部”完整示例
- Step 2 可选启用 AI 建议对象与关系

## 本地启动

```bash
npm install
npm run dev
```

## 代理层

仓库内置 Cloudflare Pages Functions 版本代理：

```text
functions/api/extract.js
public/_routes.json
```

部署到 Cloudflare Pages 后，`functions/api/extract.js` 会自动映射为同域接口：

```http
POST /api/extract
Content-Type: application/json
```

请求体：

```bash
{ "unit": "某业务单元", "steps": ["步骤1", "步骤2"] }
```

本地或部署时，请在 Pages 项目的环境变量 / Secret 中配置服务端密钥：

```bash
DEEPSEEK_API_KEY=your_key_here
```

Cloudflare 推荐用 Secret 存储，不要写进仓库。

`public/_routes.json` 只让 `/api/*` 进入 Functions，其余静态资源仍按静态站点方式分发。

构建静态文件：

```bash
npm run build
```

本地查看构建产物时，请使用静态服务：

```bash
npm run build
npm run serve
```

然后打开 [http://127.0.0.1:4173](http://127.0.0.1:4173)。

## 部署

推荐部署到 Cloudflare Pages：

1. 构建命令：`npm run build`
2. 输出目录：`dist`
3. 在 Pages 项目里配置环境变量：`DEEPSEEK_API_KEY`

这样前端访问 `/api/extract` 时会和站点保持同域，无需额外 CORS 配置。
