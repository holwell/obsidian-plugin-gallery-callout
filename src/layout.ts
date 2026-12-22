/**
 * 九宫格布局规则（与 halo-theme-handsome 的瞬间九宫格一致）。
 *
 * - 1 张：单图模式，保持原比例，宽高都不超过九宫格整体边长
 * - 2 / 4 张：两列
 * - 3 / 5..9 张：三列（5 张及以上沿用设置里的默认列数，默认 3）
 * - 超过 9 张：只显示前 9 张
 */

export const MAX_GALLERY_IMAGES = 9;

/** 展示用的图片数量：夹在 0..9。 */
export function clampGalleryCount(total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  return Math.min(Math.floor(total), MAX_GALLERY_IMAGES);
}

/** 是否超过 9 张（需要截断）。 */
export function hasGalleryOverflow(total: number): boolean {
  return Number.isFinite(total) && Math.floor(total) > MAX_GALLERY_IMAGES;
}

/** 按图片数量推导网格列数。 */
export function columnsForCount(total: number, fallbackColumns: number): number {
  const count = clampGalleryCount(total);
  if (count === 0) return fallbackColumns;
  if (count === 1) return 1;
  if (count === 2 || count === 4) return 2;
  if (count === 3) return 3;
  return fallbackColumns;
}
