import { App, Modal } from "obsidian";
import { dampedSwipeOffset, resolveSwipeTarget } from "../swipe.ts";

export interface GalleryLightboxItem {
  src: string;
  alt: string;
}

/**
 * 点击九宫格图片后的放大预览弹窗。
 * 同一九宫格的多张图片可以用鼠标左右拖动切换（无左右按钮）。
 */
export class GalleryLightboxModal extends Modal {
  private index: number;
  private stageEl: HTMLElement | null = null;
  private imgEl: HTMLImageElement | null = null;
  private counterEl: HTMLElement | null = null;

  private pointerId: number | null = null;
  private startX = 0;
  private dragOffset = 0;
  private dragging = false;
  private dragged = false;
  private animating = false;
  private opened = false;

  constructor(
    app: App,
    private readonly items: GalleryLightboxItem[],
    initialIndex: number,
  ) {
    super(app);
    this.index = Math.min(Math.max(initialIndex, 0), Math.max(items.length - 1, 0));
  }

  onOpen(): void {
    this.opened = true;
    this.modalEl.addClass("gallery-callout-lightbox");
    this.contentEl.empty();

    const stage = this.contentEl.createDiv({
      cls: "gallery-callout-lightbox-stage",
    });
    this.stageEl = stage;
    if (this.items.length > 1) stage.addClass("is-swipeable");

    const img = stage.createEl("img", {
      cls: "gallery-callout-lightbox-img",
      attr: {
        src: this.current.src,
        alt: this.current.alt,
        draggable: "false",
      },
    });
    this.imgEl = img;

    const counter = this.contentEl.createDiv({
      cls: "gallery-callout-lightbox-counter",
    });
    this.counterEl = counter;
    this.updateCounter();

    img.addEventListener("dragstart", (event) => event.preventDefault());
    img.addEventListener("click", (event) => event.stopPropagation());

    stage.addEventListener("pointerdown", this.handlePointerDown);
    stage.addEventListener("pointermove", this.handlePointerMove);
    stage.addEventListener("pointerup", this.handlePointerUp);
    stage.addEventListener("pointercancel", this.handlePointerUp);

    this.contentEl.addEventListener("click", this.handleContentClick);
    this.modalEl.addEventListener("click", this.handleModalClick);

    this.scope.register([], "ArrowLeft", (event) => {
      event.preventDefault();
      void this.step(-1);
      return false;
    });
    this.scope.register([], "ArrowRight", (event) => {
      event.preventDefault();
      void this.step(1);
      return false;
    });
  }

  onClose(): void {
    this.opened = false;
    this.cancelDrag();
    this.imgEl?.getAnimations().forEach((animation) => animation.cancel());
    this.contentEl.empty();
    this.stageEl = null;
    this.imgEl = null;
    this.counterEl = null;
  }

  private get current(): GalleryLightboxItem {
    return this.items[this.index];
  }

  private updateCounter(): void {
    if (!this.counterEl) return;
    if (this.items.length <= 1) {
      this.counterEl.textContent = "";
      this.counterEl.hide();
      return;
    }
    this.counterEl.show();
    this.counterEl.textContent = `${this.index + 1} / ${this.items.length}`;
  }

  private updateMedia(): void {
    const img = this.imgEl;
    if (!img) return;
    const item = this.current;
    img.src = item.src;
    img.alt = item.alt;
    this.updateCounter();
    this.preloadNeighbours();
  }

  private preloadNeighbours(): void {
    for (const offset of [-1, 1]) {
      const neighbour = this.items[this.index + offset];
      if (!neighbour) continue;
      const preload = new Image();
      preload.src = neighbour.src;
    }
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (event.button !== 0 || this.animating) return;
    const stage = this.stageEl;
    const img = this.imgEl;
    if (!stage || !img) return;
    this.dragged = false;
    this.dragging = true;
    this.pointerId = event.pointerId;
    this.startX = event.clientX;
    this.dragOffset = 0;
    img.getAnimations().forEach((animation) => animation.cancel());
    img.style.transform = "";
    img.style.opacity = "";
    stage.addClass("is-dragging");
    try {
      stage.setPointerCapture(event.pointerId);
    } catch {
      /* 忽略无法捕获的指针 */
    }
    event.preventDefault();
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.dragging || event.pointerId !== this.pointerId) return;
    const img = this.imgEl;
    if (!img) return;
    const raw = event.clientX - this.startX;
    const offset = dampedSwipeOffset(this.index, this.items.length, raw);
    this.dragOffset = offset;
    if (Math.abs(raw) > 4) this.dragged = true;
    img.style.transform = `translateX(${offset}px)`;
    event.preventDefault();
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (!this.dragging || event.pointerId !== this.pointerId) return;
    const stage = this.stageEl;
    const img = this.imgEl;
    this.dragging = false;
    this.pointerId = null;
    stage?.removeClass("is-dragging");
    if (stage?.hasPointerCapture(event.pointerId)) {
      stage.releasePointerCapture(event.pointerId);
    }
    if (!img) return;

    const width = stage?.clientWidth || 400;
    const threshold = Math.max(40, Math.min(120, width * 0.12));
    const target = resolveSwipeTarget(
      this.index,
      this.items.length,
      this.dragOffset,
      threshold,
    );
    if (target === null) {
      this.snapBack();
      return;
    }
    const direction = target > this.index ? 1 : -1;
    void this.slideTo(target, direction);
  };

  private readonly handleContentClick = (event: MouseEvent): void => {
    const target = event.target as Node | null;
    if (target !== this.contentEl && target !== this.stageEl) return;
    if (this.dragged) {
      this.dragged = false;
      return;
    }
    this.close();
  };

  private readonly handleModalClick = (event: MouseEvent): void => {
    if (event.target === this.modalEl) this.close();
  };

  private cancelDrag(): void {
    this.dragging = false;
    this.dragged = false;
    this.pointerId = null;
    this.dragOffset = 0;
    this.stageEl?.removeClass("is-dragging");
  }

  private snapBack(): void {
    const img = this.imgEl;
    const from = this.dragOffset;
    this.dragOffset = 0;
    if (!img || Math.abs(from) < 1) {
      if (img) img.style.transform = "";
      return;
    }
    const animation = img.animate(
      [
        { transform: `translateX(${from}px)` },
        { transform: "translateX(0px)" },
      ],
      { duration: 160, easing: "ease-out" },
    );
    animation.finished
      .catch(() => undefined)
      .then(() => {
        if (this.imgEl === img) img.style.transform = "";
      });
  }

  private async step(direction: -1 | 1): Promise<void> {
    const target = this.index + direction;
    if (target < 0 || target >= this.items.length) return;
    await this.slideTo(target, direction);
  }

  private async slideTo(target: number, direction: -1 | 1): Promise<void> {
    if (this.animating || target === this.index) return;
    const img = this.imgEl;
    if (!img) return;
    this.animating = true;
    this.dragging = false;
    const width = this.stageEl?.clientWidth || 400;
    const from = this.dragOffset;
    this.dragOffset = 0;

    try {
      const out = img.animate(
        [
          { transform: `translateX(${from}px)`, opacity: 1 },
          {
            transform: `translateX(${direction > 0 ? -width : width}px)`,
            opacity: 0,
          },
        ],
        { duration: 180, easing: "ease-out" },
      );
      await out.finished.catch(() => undefined);
      out.cancel();
      if (!this.opened || !img.isConnected) return;

      img.style.transform = "";
      this.index = target;
      this.updateMedia();

      const enter = img.animate(
        [
          {
            transform: `translateX(${direction > 0 ? width : -width}px)`,
            opacity: 0,
          },
          { transform: "translateX(0px)", opacity: 1 },
        ],
        { duration: 180, easing: "ease-out" },
      );
      await enter.finished.catch(() => undefined);
      enter.cancel();
    } finally {
      if (this.imgEl === img) {
        img.style.transform = "";
        img.style.opacity = "";
      }
      this.animating = false;
    }
  }
}
