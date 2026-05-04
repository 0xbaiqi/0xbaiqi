# github-banner

GitHub 主页横幅，基于 Cloudflare Pages + Pages Functions 构建。

- `/` — 全屏粒子网络动画（canvas，纯客户端）
- `/banner.svg` — 带动画的 SVG 横幅，可直接嵌入 GitHub README

**线上地址：** https://github-banner.pages.dev

---

## 在 GitHub README 中使用

```markdown
![banner](https://github-banner.pages.dev/banner.svg)
```

> GitHub 渲染 SVG 时会过滤 `<animate>` 标签，动画效果在 GitHub README 中不会播放。若需要动画效果，可链接到演示页面：
>
> ```markdown
> [![banner](https://github-banner.pages.dev/banner.svg)](https://github-banner.pages.dev/)
> ```

---

## 本地开发

```bash
npm install -g wrangler
wrangler login

# 启动本地开发服务器（含 Pages Functions 热重载）
wrangler pages dev public
```

访问 http://localhost:8788 和 http://localhost:8788/banner.svg

---

## 部署

```bash
wrangler pages deploy public --project-name github-banner --branch production
```

`--branch production` 对应 Cloudflare Pages 项目中配置的生产分支，缺少该参数会部署到预览环境。

---

## 项目结构

```
.
├── public/
│   └── index.html        # 粒子网络动画演示页
├── functions/
│   └── banner.svg.js     # Pages Function，生成 SVG 横幅
└── wrangler.toml         # Pages 部署配置
```
