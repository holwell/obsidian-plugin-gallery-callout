/**
 * Gallery Callout 插件入口。
 *
 * 唯一职责：给 `> [!gallery]` callout 注入网格样式（默认三列九宫格），
 * 让文末一组标准 `![[...]]` 图片以网格展示；不解析、不改写任何 Markdown。
 */
import { Plugin } from "obsidian";
import { HIDE_TITLE_CLASS, buildStyleState } from "./apply.ts";
import { DEFAULT_SETTINGS, normalizeSettings, type PluginSettings } from "./settings.ts";
import { GalleryCalloutSettingTab } from "./ui/settings-tab.ts";

export default class GalleryCalloutPlugin extends Plugin {
  settings: PluginSettings = { ...DEFAULT_SETTINGS };

  async onload(): Promise<void> {
    this.settings = normalizeSettings(await this.loadData());
    this.applyStyle();
    this.addSettingTab(new GalleryCalloutSettingTab(this.app, this));
  }

  onunload(): void {
    this.clearStyle();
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
  }
}
