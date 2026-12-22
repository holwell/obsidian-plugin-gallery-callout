import { App, Modal } from "obsidian";

/** 点击九宫格图片后的放大预览弹窗。 */
export class GalleryLightboxModal extends Modal {
  constructor(
    app: App,
    private readonly src: string,
    private readonly alt: string,
  ) {
    super(app);
  }

  onOpen(): void {
    this.modalEl.addClass("gallery-callout-lightbox");
    this.contentEl.empty();
    const img = this.contentEl.createEl("img", {
      cls: "gallery-callout-lightbox-img",
      attr: {
        src: this.src,
        alt: this.alt,
        draggable: "false",
      },
    });
    img.addEventListener("click", (event) => event.stopPropagation());
    this.modalEl.addEventListener("click", (event) => {
      if (event.target === this.modalEl || event.target === this.contentEl) {
        this.close();
      }
    });
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
