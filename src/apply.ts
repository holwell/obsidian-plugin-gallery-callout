/** 把设置映射成注入到 document.body 的 CSS 变量与 class（纯函数，便于测试）。 */

import type { PluginSettings } from "./settings.ts";

export const HIDE_TITLE_CLASS = "gallery-callout-hide-title";

export interface StyleState {
  vars: Record<string, string>;
  classes: string[];
}

export function buildStyleState(settings: PluginSettings): StyleState {
  return {
    vars: {
      // 百分比：多图网格宽度、单图最大宽度
      "--gallery-callout-width": `${settings.widthPercent}%`,
      // 同一百分比的容器查询单位：单图最大高度（= 3×3 九宫格整体边长）
      "--gallery-callout-width-cqw": `${settings.widthPercent}cqw`,
      "--gallery-callout-columns": String(settings.columns),
      "--gallery-callout-gap": `${settings.gap}px`,
      "--gallery-callout-radius": `${settings.radius}px`,
      "--gallery-callout-aspect": settings.square ? "1 / 1" : "auto",
      "--gallery-callout-fit": settings.square ? "cover" : "contain",
      "--gallery-callout-img-height": settings.square ? "100%" : "auto",
    },
    classes: settings.hideTitle ? [HIDE_TITLE_CLASS] : [],
  };
}
