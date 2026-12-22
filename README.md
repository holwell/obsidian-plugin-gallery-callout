# Obsidian Gallery Callout

把 `> [!gallery]` callout 渲染成 Handsome 主题风格九宫格的 Obsidian 插件。

图片仍然是标准的 `![[...]]` / `![](...)` Markdown 嵌入；插件只负责注入样式与标记图片数量，不解析、不改写正文。**不装插件时，callout 退化为普通引用块，图片照样显示**——这是选择 callout 作为容器的原因。

## 布局规则

与 Halo 主题 `halo-theme-handsome` 的瞬间九宫格保持一致：

| 图片数量 | 布局 |
| --- | --- |
| 1 张 | 保持原比例，宽、高都不超过九宫格整体边长（默认 310px） |
| 2 张 / 4 张 | 两列（4 张为 2×2） |
| 3 张 / 5–9 张 | 三列 |
| 超过 9 张 | 只显示前 9 张（约定每张图片独占一行） |

多图单元为 1:1 方格（`object-fit: cover`），整体网格宽度等于九宫格边长。

## 用法

在笔记里写：

```markdown
> [!gallery]
> ![[assets/photo-1.jpg]]
> ![[assets/photo-2.jpg]]
> ![[assets/photo-3.jpg]]
```

单个 callout 可以覆盖列数（优先于按数量推导）：

```markdown
> [!gallery|2]
> ![[a.jpg]]
> ![[b.jpg]]
```

## 设置

- **九宫格边长**：3×3 整体边长（默认 310px）。单图宽高上限、多图网格总宽都取它。
- **多图列数**：5 张及以上时的每行图片数（1–6，默认 3）。
- **间距**：图片间隙（0–24px，默认 5）。
- **圆角**：图片圆角（0–24px，默认 5）。
- **正方形裁切**：开启则多图 1:1 `object-fit: cover`，关闭则保留原比例；单图始终原比例。
- **隐藏标题栏**：隐藏 callout 的标题，只显示网格（默认开启）。

设置通过 `document.body` 上的 CSS 变量（`--gallery-callout-*`）与 class（`gallery-callout-hide-title`）生效，`styles.css` 消费它们。

插件运行时用 `MutationObserver` 观察 DOM，在每个 gallery callout 上写入 `data-gallery-count` / `data-gallery-columns` / `data-gallery-overflow`，CSS 据此选择布局；不移动、不复制正文节点。

## 开发

```bash
npm install
npm run check          # tsc 类型检查
npm test               # node --test 单测
npm run build          # 构建 main.js 到项目目录
npm run build-to-workdir   # 构建并交付到 vault 插件目录
```

交付目录解析顺序：环境变量 `GALLERY_CALLOUT_PLUGIN_DIR` > `workdir.json` 的 `pluginDir` > 默认 `/mnt/e/ObsidianVault/.obsidian/plugins/gallery-callout`。

## 设计文档

完整设计、取舍与状态见 ObsidianVault：`Projects/obsidian-plugin-gallery-callout/`。
