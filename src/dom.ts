/**
 * 把 gallery callout 里的图片数量写到 DOM 属性上，供 styles.css 选择布局：
 *
 * - data-gallery-count    展示数量（1..9）
 * - data-gallery-columns  按数量推导的列数（1..6）
 * - data-gallery-overflow 超过 9 张时为 "true"
 *
 * 只写属性，不改动、不移动任何正文节点。
 */

import {
  clampGalleryCount,
  columnsForCount,
  hasGalleryOverflow,
} from "./layout.ts";

export const GALLERY_SELECTOR = '.callout[data-callout="gallery"]';
export const COUNT_ATTR = "data-gallery-count";
export const COLUMNS_ATTR = "data-gallery-columns";
export const OVERFLOW_ATTR = "data-gallery-overflow";

/** 统计 callout 内容区里的图片数量。 */
export function countGalleryImages(el: HTMLElement): number {
  const content = el.querySelector(":scope > .callout-content");
  if (!content) return 0;
  return content.querySelectorAll("img").length;
}

/** 把图片总数写成 callout 上的布局属性；0 张时清空。 */
export function applyGalleryCount(
  el: HTMLElement,
  total: number,
  fallbackColumns: number,
): void {
  if (!Number.isFinite(total) || total <= 0) {
    el.removeAttribute(COUNT_ATTR);
    el.removeAttribute(COLUMNS_ATTR);
    el.removeAttribute(OVERFLOW_ATTR);
    return;
  }
  el.setAttribute(COUNT_ATTR, String(clampGalleryCount(total)));
  el.setAttribute(COLUMNS_ATTR, String(columnsForCount(total, fallbackColumns)));
  if (hasGalleryOverflow(total)) {
    el.setAttribute(OVERFLOW_ATTR, "true");
  } else {
    el.removeAttribute(OVERFLOW_ATTR);
  }
}

export function syncGalleryCallout(
  el: HTMLElement,
  fallbackColumns: number,
): void {
  applyGalleryCount(el, countGalleryImages(el), fallbackColumns);
}

export function syncGalleryCallouts(
  root: ParentNode,
  fallbackColumns: number,
): void {
  root
    .querySelectorAll<HTMLElement>(GALLERY_SELECTOR)
    .forEach((el) => syncGalleryCallout(el, fallbackColumns));
}
