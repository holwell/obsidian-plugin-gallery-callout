# Obsidian Gallery Callout

把 `> [!gallery]` callout 渲染成图片网格（默认三列九宫格）的 Obsidian 插件。

图片仍然是标准的 `![[...]]` / `![](...)` Markdown 嵌入；插件只负责注入网格样式，不解析、不改写正文。**不装插件时，callout 退化为普通引用块，图片照样显示**——这是选择 callout 作为容器的原因。

## 用法

在笔记里写：

```markdown
> [!gallery]
> ![[assets/photo-1.jpg]]
> ![[assets/photo-2.jpg]]
> ![[assets/photo-3.jpg]]
```

渲染为三列网格。单个 callout 可以覆盖列数：

```markdown
> [!gallery|2]
> ![[a.jpg]]
> ![[b.jpg]]
```

## 设置

- **列数**：默认每行图片数（1–6，默认 3）。
- **间距**：图片间隙（0–24px，默认 6）。
- **圆角**：图片圆角（0–24px，默认 6）。
- **正方形裁切**：开启则 1:1 `object-fit: cover`，关闭则保留原比例。
- **隐藏标题栏**：隐藏 callout 的标题，只显示网格（默认开启）。

设置通过 `document.body` 上的 CSS 变量（`--gallery-callout-*`）与 class（`gallery-callout-hide-title`）生效，`styles.css` 消费它们。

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
