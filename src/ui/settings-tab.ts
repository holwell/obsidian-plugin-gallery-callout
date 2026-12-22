import { App, PluginSettingTab, Setting } from "obsidian";
import type GalleryCalloutPlugin from "../main.ts";
import { COLUMN_OPTIONS, MAX_WIDTH_PERCENT, MIN_WIDTH_PERCENT } from "../settings.ts";

export class GalleryCalloutSettingTab extends PluginSettingTab {
  private readonly plugin: GalleryCalloutPlugin;

  constructor(app: App, plugin: GalleryCalloutPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass("gallery-callout-settings");

    new Setting(containerEl)
      .setName("九宫格边长")
      .setDesc(
        "3×3 九宫格的整体边长占笔记宽度的百分比（默认 50%）。单张图片保持原比例且宽高都不超过它；多图网格总宽等于它。",
      )
      .addSlider((slider) =>
        slider
          .setLimits(MIN_WIDTH_PERCENT, MAX_WIDTH_PERCENT, 5)
          .setValue(this.plugin.settings.widthPercent)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.widthPercent = value;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("多图列数")
      .setDesc(
        "5 张及以上时每行图片数。2 张 / 4 张固定两列，3 张固定三列（对齐 Handsome 主题）；单个 callout 可用 > [!gallery|4] 临时覆盖。",
      )
      .addDropdown((dropdown) => {
        for (const n of COLUMN_OPTIONS) dropdown.addOption(String(n), `${n} 列`);
        dropdown.setValue(String(this.plugin.settings.columns));
        dropdown.onChange(async (value) => {
          this.plugin.settings.columns = Number(value);
          await this.plugin.saveSettings();
        });
      });

    new Setting(containerEl)
      .setName("间距")
      .setDesc("图片之间的间隙（px）。")
      .addSlider((slider) =>
        slider
          .setLimits(0, 24, 1)
          .setValue(this.plugin.settings.gap)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.gap = value;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("圆角")
      .setDesc("图片圆角（px）。")
      .addSlider((slider) =>
        slider
          .setLimits(0, 24, 1)
          .setValue(this.plugin.settings.radius)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.radius = value;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("正方形裁切")
      .setDesc(
        "开启后多图按 1:1 裁切（cover）；关闭则保留原比例。单张图片始终保留原比例。",
      )
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.square).onChange(async (value) => {
          this.plugin.settings.square = value;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName("隐藏标题栏")
      .setDesc("隐藏 gallery callout 的标题，只显示图片网格。")
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.hideTitle).onChange(async (value) => {
          this.plugin.settings.hideTitle = value;
          await this.plugin.saveSettings();
        }),
      );
  }
}
