/** 插件设置（data.json）。 */

export interface PluginSettings {
  /** 九宫格整体边长占笔记宽度的百分比，10..100。 */
  widthPercent: number;
  /** 5 张及以上时每行图片数，1..6。 */
  columns: number;
  /** 图片间距，px，0..24。 */
  gap: number;
  /** 图片圆角，px，0..24。 */
  radius: number;
  /** 多图是否强制 1:1 裁切（object-fit: cover）；关闭则按原比例显示。单图始终原比例。 */
  square: boolean;
  /** 是否隐藏 callout 标题栏。 */
  hideTitle: boolean;
}

export const DEFAULT_SETTINGS: PluginSettings = {
  widthPercent: 50,
  columns: 3,
  gap: 5,
  radius: 5,
  square: true,
  hideTitle: true,
};

export const COLUMN_OPTIONS = [1, 2, 3, 4, 5, 6] as const;

export const MIN_WIDTH_PERCENT = 10;
export const MAX_WIDTH_PERCENT = 100;

export function normalizeSettings(raw: unknown): PluginSettings {
  const out = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.widthPercent === "number" &&
    Number.isFinite(obj.widthPercent)
  ) {
    out.widthPercent = clamp(
      Math.round(obj.widthPercent),
      MIN_WIDTH_PERCENT,
      MAX_WIDTH_PERCENT,
    );
  }
  if (typeof obj.columns === "number" && Number.isFinite(obj.columns)) {
    out.columns = clamp(Math.round(obj.columns), 1, 6);
  }
  if (typeof obj.gap === "number" && Number.isFinite(obj.gap)) {
    out.gap = clamp(Math.round(obj.gap), 0, 24);
  }
  if (typeof obj.radius === "number" && Number.isFinite(obj.radius)) {
    out.radius = clamp(Math.round(obj.radius), 0, 24);
  }
  if (typeof obj.square === "boolean") out.square = obj.square;
  if (typeof obj.hideTitle === "boolean") out.hideTitle = obj.hideTitle;
  return out;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
