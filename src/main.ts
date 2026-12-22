/**
 * Gallery Callout 插件入口。
 *
 * 职责：
 * 1. 把设置写到 body 的 CSS 变量与 class 上；
 * 2. 观察 DOM，给 `> [!gallery]` callout 标上图片数量与列数属性，
 *    让 styles.css 按 Handsome 主题的九宫格规则渲染。
 *
 * 不解析、不改写任何 Markdown。
 */
import { Plugin } from "obsidian";
import { HIDE_TITLE_CLASS, buildStyleState } from "./apply.ts";
import { syncGalleryCallouts } from "./dom.ts";
import { DEFAULT_SETTINGS, normalizeSettings, type PluginSettings } from "./settings.ts";
import { GalleryCalloutSettingTab } from "./ui/settings-tab.ts";

export default class GalleryCalloutPlugin extends Plugin {
  settings: PluginSettings = { ...DEFAULT_SETTINGS };
  private syncTimer: number | null = null;
  private observer: MutationObserver | null = null;

  async onload(): Promise<void> {
    this.settings = normalizeSettings(await this.loadData());
    this.applyStyle();
    this.addSettingTab(new GalleryCalloutSettingTab(this.app, this));

    this.observer = new MutationObserver(() => this.scheduleSync());
    this.observer.observe(document.body, { childList: true, subtree: true });
    this.register(() => this.observer?.disconnect());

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
