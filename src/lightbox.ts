/**
 * 基于 lightGallery 的灯箱封装。
 *
 * 每次打开用动态模式创建一个临时宿主元素，关闭后销毁实例并移除宿主；
 * 核心交互（鼠标拖动/触摸滑动切换、键盘方向键、计数器、遮罩关闭）交给 lightGallery，
 * 关闭左右切换按钮（controls: false）延续「不要按钮」的偏好。
 */
import lightGallery, { type LightGallery } from "lightgallery";

export interface GalleryLightboxItem {
  src: string;
  alt: string;
}

let hostEl: HTMLElement | null = null;
let gallery: LightGallery | null = null;

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return char;
    }
  });
}

function disposeHost(host: HTMLElement, instance: LightGallery): void {
  try {
    instance.destroy();
  } catch {
    /* 忽略重复销毁 */
  }
  host.remove();
  if (hostEl === host) hostEl = null;
  if (gallery === instance) gallery = null;
}

/** 关闭并清理当前打开的灯箱（如有）。 */
export function closeGalleryLightbox(): void {
  const host = hostEl;
  const instance = gallery;
  hostEl = null;
  gallery = null;
  if (!host || !instance) return;
  try {
    instance.closeGallery(true);
  } catch {
    /* 忽略未打开状态 */
  }
  window.setTimeout(() => {
    try {
      instance.destroy();
    } catch {
      /* 忽略重复销毁 */
    }
    host.remove();
  }, 0);
}

/** 打开灯箱，从 initialIndex 开始预览同一九宫格内的图片。 */
export function openGalleryLightbox(
  items: GalleryLightboxItem[],
  initialIndex: number,
): void {
  if (!items.length) return;
  closeGalleryLightbox();

  const host = document.createElement("div");
  host.className = "gallery-callout-lightbox-host";
  document.body.appendChild(host);
  hostEl = host;

  const instance = lightGallery(host, {
    dynamic: true,
    dynamicEl: items.map((item) => ({
      src: item.src,
      thumb: item.src,
      subHtml: item.alt
        ? `<div class="gallery-callout-lightbox-caption">${escapeHtml(item.alt)}</div>`
        : "",
    })),
    licenseKey: "0000-0000-000-0000",
    controls: false,
    counter: true,
    enableSwipe: true,
    enableDrag: true,
    download: false,
    mousewheel: false,
    loop: false,
    mode: "lg-slide",
    speed: 250,
    hideBarsDelay: 0,
    closable: true,
    escKey: true,
    keyPress: true,
  });
  gallery = instance;

  host.addEventListener(
    "lgAfterClose",
    () => {
      window.setTimeout(() => disposeHost(host, instance), 0);
    },
    { once: true },
  );

  const index = Math.min(Math.max(initialIndex, 0), items.length - 1);
  instance.openGallery(index);
}
