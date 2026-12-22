/**
 * Gallery Callout 插件入口。
 *
 * 职责：
 * 1. 把设置写到 body 的 CSS 变量与 class 上；
 * 2. 观察 DOM，给 `> [!gallery]` callout 标上图片数量与列数属性，
 *    让 styles.css 按 Handsome 主题的九宫格规则渲染；
 * 3. 拦截九宫格图片的点击，打开放大预览弹窗（不进入源码编辑）；
 *    右上角的嵌入操作按钮（源码切换等）仍放行给 Obsidian。
 *
 * 不解析、不改写任何 Markdown。
 */
import { Plugin } from "obsidian";
import { HIDE_TITLE_CLASS, buildStyleState } from "./apply.ts";
import { GALLERY_SELECTOR, syncGalleryCallouts } from "./dom.ts";
import { DEFAULT_SETTINGS, normalizeSettings, type PluginSettings } from "./settings.ts";
import { GalleryLightboxModal } from "./ui/lightbox.ts";
import { GalleryCalloutSettingTab } from "./ui/settings-tab.ts";

/** 这些区域里的点击要放行给 Obsidian（源码切换、调整大小、链接等）。 */
const PASSTHROUGH_SELECTOR =
  ".embed-actions, .image-resize-corner, .clickable-icon, a, button";

export default class GalleryCalloutPlugin extends Plugin {
  settings: PluginSettings = { ...DEFAULT_SETTINGS };
  private syncTimer: number | null = null;
  private observer: MutationObserver | null = null;

  private readonly handleGalleryPointer = (event: Event): void => {
    if (event instanceof MouseEvent) {
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
    }
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest(PASSTHROUGH_SELECTOR)) return;
    const img = target.closest("img");
    if (!(img instanceof HTMLImageElement)) return;
    if (!img.closest(GALLERY_SELECTOR)) return;
    if (img.closest(".callout-title")) return;

    // 拦住 Obsidian 的点击处理，避免在实时预览里把 callout 切回源码。
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    if (event.type === "click") {
      const src = img.currentSrc || img.src;
      if (!src) return;
      new GalleryLightboxModal(this.app, src, img.alt || "").open();
    }
  };

  async onload(): Promise<void> {
    this.settings = normalizeSettings(await this.loadData());
    this.applyStyle();
    this.addSettingTab(new GalleryCalloutSettingTab(this.app, this));

    this.observer = new MutationObserver(() => this.scheduleSync());
    this.observer.observe(document.body, { childList: true, subtree: true });
    this.register(() => this.observer?.disconnect());

    for (const type of ["pointerdown", "mousedown", "click"] as const) {
      document.addEventListener(type, this.handleGalleryPointer, true);
      this.register(() =>
        document.removeEventListener(type, this.handleGalleryPointer, true),
      );
    }

    this.app.workspace.onLayoutReady(() => this.syncNow());
    this.registerEvent(
      this.app.workspace.on("layout-change", () => this.scheduleSync()),
    );
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", () => this.scheduleSync()),
    );
  }

  onunload(): void {
    if (this.syncTimer !== null) window.clearTimeout(this.syncTimer);
    this.syncTimer = null;
    this.observer?.disconnect();
    this.observer = null;
    this.clearStyle();
  }

  /** 合并同一帧内的多次 DOM 变更，60ms 后统一同步。 */
  private scheduleSync(): void {
    if (this.syncTimer !== null) return;
    this.syncTimer = window.setTimeout(() => {
      this.syncTimer = null;
      this.syncNow();
    }, 60);
  }

  private syncNow(): void {
    syncGalleryCallouts(document, this.settings.columns);
  }

  /** 把设置写到 body 的 CSS 变量与 class 上，样式表消费它们。 */
  applyStyle(): void {
    const { vars, classes } = buildStyleState(this.settings);
    const body = document.body;
    for (const [name, value] of Object.entries(vars)) {
      body.style.setProperty(name, value);
    }
    body.classList.toggle(HIDE_TITLE_CLASS, classes.includes(HIDE_TITLE_CLASS));
  }

  private clearStyle(): void {
    const body = document.body;
    for (const name of Object.keys(buildStyleState(DEFAULT_SETTINGS).vars)) {
      body.style.removeProperty(name);
    }
    body.classList.remove(HIDE_TITLE_CLASS);
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    this.applyStyle();
    this.syncNow();
  }
}
