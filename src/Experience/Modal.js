import gsap from "gsap";

export class Modal {
  static _openCount = 0;
  static get anyOpen() { return Modal._openCount > 0; }

  constructor() {
    this._overlay = document.createElement("div");
    this._overlay.className = "modal-overlay";

    this._el = document.createElement("div");
    this._el.className = "modal";
    this._el.inert = true;
    this._el.setAttribute("aria-hidden", "true");
    this._el.setAttribute("role", "dialog");
    this._el.setAttribute("aria-modal", "true");
    this._active = false;
    this._motion = matchMedia("(prefers-reduced-motion: reduce)");
    this._el.innerHTML = '<button class="modal__close-button" aria-label="关闭详情">&#x2715;</button><h2 class="modal__title"></h2><div class="modal__paragraph"></div>';

    this._viewer = document.createElement("dialog");
    this._viewer.className = "media-viewer";
    this._viewer.setAttribute("aria-label", "媒体全屏预览");
    this._viewer.innerHTML = '<button class="media-viewer__close" type="button" aria-label="关闭放大预览">×</button><div class="media-viewer__content"></div>';
    document.body.append(this._viewer);
    this._viewer.querySelector(".media-viewer__close").addEventListener("click", () => this.closeMediaViewer());
    this._viewer.addEventListener("click", (event) => {
      if (event.target === this._viewer) this.closeMediaViewer();
    });
    this._viewer.addEventListener("close", () => {
      this._viewer.querySelector(".media-viewer__content").replaceChildren();
      this._viewerTrigger?.focus({ preventScroll: true });
    });

    document.body.appendChild(this._overlay);
    document.body.appendChild(this._el);
    gsap.set(this._el, { xPercent: -50, yPercent: -50 });

    this._overlay.addEventListener("click", () => this.close());
    this._closeBtn = this._el.querySelector(".modal__close-button");
    this._closeBtn.addEventListener("click", () => this.close());
    this._el.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        this.close();
      } else if (event.key === "Tab") {
        const focusable = this._el.querySelectorAll("button, a[href], video[controls]");
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (first && document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    });
  }

  open(title, text) {
    this._el.querySelector(".modal__title").textContent = title;
    const content = this._el.querySelector(".modal__paragraph");
    content.replaceChildren();
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    content.append(paragraph);
    this._show();
  }

  openProject(project) {
    this._el.querySelector(".modal__title").textContent = project.title || "";
    const content = this._el.querySelector(".modal__paragraph");
    content.replaceChildren();

    if (project.english) {
      const english = document.createElement("em");
      english.textContent = project.english;
      content.append(english);
    }
    if (project.subtitle) {
      const subtitle = document.createElement("strong");
      subtitle.textContent = project.subtitle;
      content.append(subtitle);
    }
    if (project.body) {
      const description = document.createElement("p");
      description.className = "project-description";
      description.textContent = project.body;
      content.append(description);
    }

    for (const link of project.links || []) {
      const safeLink = this.safeURL(link.url, true);
      if (!safeLink || !link.label) continue;
      const anchor = document.createElement("a");
      anchor.href = safeLink;
      anchor.textContent = link.label;
      anchor.className = "project-link";
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      content.append(anchor);
    }

    for (const item of project.media || []) {
      const src = this.safeURL(item.src, false);
      if (!src) continue;
      const figure = document.createElement("figure");
      figure.className = "project-media";
      figure.addEventListener("contextmenu", (event) => event.preventDefault());
      const title = item.caption || project.title || "作品预览";
      const openViewer = () => this.openMediaViewer(item.type, src, title, item.alt || title);
      const expand = document.createElement("button");
      expand.type = "button";
      expand.className = "project-media__expand";
      expand.textContent = "⛶ 放大查看";
      expand.addEventListener("click", openViewer);
      if (item.type === "pdf") {
        const preview = document.createElement("iframe");
        preview.className = "project-pdf";
        preview.src = src + "#toolbar=0&navpanes=0&view=FitH";
        preview.title = title + "，点击放大查看";
        preview.loading = "lazy";
        figure.append(preview);
      } else if (item.type === "video") {
        const video = document.createElement("video");
        video.src = src;
        video.controls = true;
        video.preload = "metadata";
        video.playsInline = true;
        video.disablePictureInPicture = true;
        video.setAttribute("controlsList", "nodownload noremoteplayback");
        video.setAttribute("aria-label", title + "，点击放大查看");
        video.addEventListener("click", openViewer);
        figure.append(video);
      } else if (item.type === "image") {
        const image = document.createElement("img");
        image.src = src;
        image.alt = item.alt || item.caption || "";
        image.loading = "lazy";
        image.draggable = false;
        image.tabIndex = 0;
        image.setAttribute("role", "button");
        image.setAttribute("aria-label", title + "，放大查看");
        image.addEventListener("click", openViewer);
        image.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openViewer(); }
        });
        figure.append(image);
      } else continue;
      figure.append(expand);
      if (item.caption) {
        const caption = document.createElement("figcaption");
        caption.textContent = item.caption;
        figure.append(caption);
      }
      content.append(figure);
    }
    this._show();
  }

  openMediaViewer(type, src, title, alt) {
    if (!this._viewer.open) {
      this._viewerTrigger = document.activeElement;
      const content = this._viewer.querySelector(".media-viewer__content");
      content.replaceChildren();
      let media;
      if (type === "pdf") {
        media = document.createElement("iframe");
        media.src = src;
        media.title = title;
      } else if (type === "video") {
        media = document.createElement("video");
        media.src = src;
        media.controls = true;
        media.autoplay = true;
        media.playsInline = true;
        media.setAttribute("controlsList", "nodownload noremoteplayback");
        media.setAttribute("aria-label", title);
      } else {
        media = document.createElement("img");
        media.src = src;
        media.alt = alt;
        media.draggable = false;
      }
      media.className = "media-viewer__media";
      content.append(media);
      this._viewer.showModal();
      this._viewer.querySelector(".media-viewer__close").focus({ preventScroll: true });
    }
  }

  closeMediaViewer() {
    if (this._viewer.open) this._viewer.close();
  }

  safeURL(value, allowMail) {
    if (typeof value !== "string") return "";
    if (/^uploads\/[a-zA-Z0-9._-]+$/.test(value)) return new URL(import.meta.env.BASE_URL + value, window.location.href).href;
    try {
      const url = new URL(value, window.location.href);
      const allowed = allowMail ? ["https:", "http:", "mailto:"] : ["https:", "http:"];
      return allowed.includes(url.protocol) ? url.href : "";
    } catch {
      return "";
    }
  }

  _show() {
    gsap.killTweensOf([this._overlay, this._el]);
    this._overlay.style.pointerEvents = "auto";
    this._el.style.pointerEvents = "auto";
    if (!this._active) {
      this._restoreFocus = document.activeElement;
      this._active = true;
      Modal._openCount++;
    }
    this._el.inert = false;
    this._el.removeAttribute("aria-hidden");
    this._el.setAttribute("aria-label", this._el.querySelector(".modal__title").textContent);
    this._closeBtn.focus({ preventScroll: true });

    gsap.fromTo(this._overlay,
      { opacity: 0 },
      { opacity: 1, duration: this._motion.matches ? 0 : 0.35, ease: "power2.out" }
    );
    gsap.fromTo(this._el,
      { opacity: 0, scale: 0.92 },
      { opacity: 1, scale: 1, duration: this._motion.matches ? 0 : 0.35, ease: "back.out(1.4)" }
    );
  }

  close() {
    if (!this._active) return;
    this._active = false;
    Modal._openCount--;
    this._restoreFocus?.focus({ preventScroll: true });
    this._el.inert = true;
    this._el.setAttribute("aria-hidden", "true");
    gsap.killTweensOf([this._overlay, this._el]);
    gsap.to(this._overlay, {
      opacity: 0,
      duration: this._motion.matches ? 0 : 0.25,
      ease: "power2.in",
      onComplete: () => { this._overlay.style.pointerEvents = "none"; },
    });
    gsap.to(this._el, {
      opacity: 0,
      scale: 0.94,
      duration: this._motion.matches ? 0 : 0.25,
      ease: "power2.in",
      onComplete: () => { this._el.style.pointerEvents = "none"; },
    });
  }

  get isOpen() { return this._active; }
}
