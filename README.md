# NULLBYTE · 科技风个人博客

一个纯静态、零依赖的个人技术博客主题，深色科技风为主、支持浅色模式，可直接部署到 GitHub Pages。

> 在线地址：**https://chengxing0833.github.io/**

---

## ✨ 特性

- **深 / 浅双主题**：右上角一键切换，选择写入 `localStorage`，无闪屏。
- **首屏氛围**：Canvas 粒子网络 + 网格 + 光斑 + 噪点，鼠标靠近时粒子会被轻微推开。
- **终端动画**：首屏卡片依次「敲出」命令与输出，纯 CSS + 原生 JS 实现。
- **打字循环**：`全栈开发者 / 性能优化爱好者 / AI 应用探索者` 自动轮播。
- **导航体验**：滚动进度条、滚动后毛玻璃吸顶、当前区块高亮、移动端抽屉菜单。
- **文章能力**：分类筛选、目录（TOC）滚动高亮、代码块一键复制、上/下一篇导航、阅读进度。
- **可访问性**：跳转链接、`aria-*`、键盘焦点环、`prefers-reduced-motion` 降级。
- **零依赖**：没有构建步骤、没有 npm 包、没有外部字体/CDN，双击即可打开。

## 🧱 技术栈

原生 HTML + CSS + JavaScript（ES5 兼容写法），无框架、无打包器。浏览器直接运行。

## 🚀 本地预览

方式一：直接双击 `index.html`。

方式二（推荐，行为更接近线上）：

```bash
# 任选一种
python -m http.server 8080
npx serve .
```

然后访问 <http://localhost:8080>。

## 📁 目录结构

```text
.
├── index.html                 # 首页：Hero / 关于 / 文章 / 项目 / 联系
├── blog.html                  # 文章归档 + 分类筛选
├── 404.html                   # 404 页面（GitHub Pages 自动使用）
├── .nojekyll                  # 关闭 Jekyll 处理，避免下划线目录被忽略
├── assets
│   ├── css/main.css           # 全部样式（设计令牌 + 组件 + 响应式）
│   ├── js/main.js             # 全部交互（主题/动画/粒子/筛选/TOC/复制）
│   └── img/favicon.svg        # 站点图标
└── posts
    ├── web-performance.html
    ├── design-system.html
    ├── css-container-queries.html
    └── ai-agents.html
```

## ✍️ 写一篇新文章

1. 复制 `posts/` 下任意一个文件，重命名为 `my-post.html`。
2. 修改 `<title>`、`page-head__title`、导语、正文，以及每个 `<h2>` 的 `id`
   （右侧目录 `toc__link` 的 `href` 要对应同一个 id）。
3. 在 `blog.html` 的文章网格中新增一张 `post-card`，并给它加上 `data-cat`
   （`perf` / `eng` / `ai`，与筛选按钮的 `data-filter` 对应）。
4. 在 `index.html` 的「最近在写」区域替换卡片。
5. 提交并推送（见下文）。

## 🎨 修改个人信息

| 想改什么 | 去哪里改 |
| --- | --- |
| 姓名、简介、技能、经历 | `index.html`（Hero、About、Timeline） |
| GitHub / 邮箱链接 | 全站搜索 `Chengxing0833`、`362877493+Chengxing0833@users.noreply.github.com` |
| 站点名 `NULLBYTE` | 全站搜索 `NULLBYTE`（同时改 `brand__name`、`<title>`） |
| 主题色 | `assets/css/main.css` 顶部 `:root` 中的 `--cyan / --violet / --pink` |
| 首屏打字文案 | `index.html` 中 `data-words="A|B|C"` |
| 终端命令动画 | `assets/js/main.js` 中的 `initTerminal` 数组 |

> 一次性替换示例（PowerShell）：
> ```powershell
> (Get-ChildItem -Recurse -File -Include *.html,*.md |
>   ForEach-Object { $c = Get-Content $_ -Raw -Encoding UTF8
>     $c.Replace('Chengxing0833','你的GitHub名').Replace('362877493+Chengxing0833@users.noreply.github.com','你的邮箱') |
>       Set-Content $_ -Encoding UTF8 })
> ```

## ☁️ 部署状态

站点已通过 GitHub Pages 上线：**https://chengxing0833.github.io/**

- 仓库：`Chengxing0833/Chengxing0833.github.io`（public）
- Pages 来源：`main` 分支根目录，`.nojekyll` 已就位
- 推送后自动重新构建，通常 1 分钟内生效

日常更新只需：

```bash
git add -A
git commit -m "post: 新文章"
git push
```

如需换自定义域名：在仓库 **Settings → Pages → Custom domain** 中填写，并在 DNS 里加一条 CNAME 记录。

## 📄 说明

- 文章内容为示例，请替换成你自己的真实经历；示例中的项目链接指向 `Chengxing0833`。
- 站点不加载任何外部资源，因此不依赖 CDN 是否可用，国内访问也稳定。
- 主题代码可自由修改与二次分发。

---

Made with care. 用代码构建所见。
