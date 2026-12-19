// ============================================================
// js/core/picker.js — the picture slots of a form
//
// A form offers three slots (an entry) or five (the profile). Each picture is
// read from the file input, checked against the image types in
// core/validation.js, and shrunk to a 900px side before it becomes a data URL:
// localStorage holds about five megabytes, and a phone photo is most of that.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Validation, el, t } = DB;

  const MAX_SIDE = 900;
  const QUALITY = 0.8;

  /**
   * Loads a data URL into an Image element, which the shrinker waits on.
   * Used by: public/js/core/picker.js:48 (loadImage())
   */
  const loadImage = (src) =>
    new Promise((resolve, reject) => {
      const image = new Image();
      // Anonymous callback inside loadImage.
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });

  /**
   * Reads a File into a data URL, the form pictures are stored in.
   * Used by: public/js/core/picker.js:65 (readAsDataUrl())
   */
  const readAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      // Anonymous callback inside readAsDataUrl.
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  /**
   * A data URL no wider or taller than MAX_SIDE, re-encoded as JPEG
   * Used by: public/js/core/picker.js:65 (shrink())
   */
  async function shrink(dataUrl) {
    const image = await loadImage(dataUrl);
    const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
    if (scale === 1 && dataUrl.length < 200000) return dataUrl;

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", QUALITY);
  }

  /**
   * One file from a picker or from the profile page, ready to store
   * Used by: public/js/core/picker.js:149 (readImageFile()), public/js/core/picker.js:175 (readImageFile (passed as a value)), public/js/pages/profile.js:108 (readImageFile()), public/js/pages/profile.js:14 (readImageFile (imported from DB))
   */
  async function readImageFile(file) {
    if (!Validation.isImageType(file.type))
      throw new Error(t("form.error.image"));
    return shrink(await readAsDataUrl(file));
  }

  /**
   * One picker: the slots, the add button and the hidden file input
   * Used by: public/js/core/picker.js:175 (Picker (from DB)), public/js/views/entry-form.js:69 (new Picker), public/js/views/entry-form.js:15 (Picker (imported from DB))
   */
  class Picker {
    #host;
    #images;
    #max;
    #onChange;
    #input;

    /**
     * Takes the host element, the starting pictures and the limit, and paints the slots.
     * Used by: public/js/views/entry-form.js:69 (new Picker())
     */
    constructor({ host, images = [], max = 3, onChange = null }) {
      this.#host = host;
      this.#images = [...images].filter(Boolean);
      this.#max = max;
      this.#onChange = onChange;
      this.render();
    }

    /**
     * A copy of the pictures currently in the picker, which the form reads on save.
     * Used by: public/js/views/entry-form.js:95 (picker.value)
     */
    get value() {
      return [...this.#images];
    }

    /**
     * Paints the picture slots, the add button and the set-main and remove controls.
     * Used by: public/js/core/picker.js:88 (this.render()), public/js/core/picker.js:150 (this.render()), public/js/core/picker.js:170 (this.render())
     */
    render() {
      if (!this.#host) return this;
      // Anonymous per-item callback for images.map(), inside Picker.render.
      const slots = this.#images.map((src, index) =>
        el(
          "div",
          { class: "db-media__slot" },
          el("img", { class: "db-media__img", src, alt: "" }),
          el(
            "button",
            {
              class: "db-media__remove",
              type: "button",
              attrs: { "aria-label": t("form.removeImage") },
              // Anonymous onClick handler of a button, inside Picker.render.
              onClick: () => this.#remove(index),
            },
            el("span", { class: "material-icons" }, "close"),
          ),
        ),
      );

      if (this.#images.length < this.#max) {
        // Anonymous onClick handler of a button, inside Picker.render.
        slots.push(
          el(
            "button",
            {
              class: "db-media__add",
              type: "button",
              onClick: () => this.#pick(),
            },
            el("span", { class: "material-icons" }, "add_photo_alternate"),
            el(
              "span",
              {},
              t("form.addImage", {
                count: this.#images.length,
                max: this.#max,
              }),
            ),
          ),
        );
      }

      this.#host.replaceChildren(...slots);
      return this;
    }

    /**
     * Opens the file dialog through a temporarily attached input and adds the chosen picture.
     * Used by: public/js/core/picker.js:118 (this.#pick())
     */
    #pick() {
      // The input lives in the document while the dialog is open: a detached
      // input does not open the file dialog in every browser, and that is the
      // difference between "Add a picture" working and doing nothing.
      this.#input?.remove();
      const input = el("input", {
        type: "file",
        accept: "image/jpeg,image/png,image/webp",
        hidden: true,
        attrs: { tabindex: "-1", "aria-hidden": "true" },
      });
      this.#input = input;

      // Anonymous change listener on input, inside Picker.#pick.
      input.addEventListener("change", async () => {
        const file = input.files?.[0];
        if (!file) return;
        try {
          this.#images.push(await readImageFile(file));
          this.render();
          if (this.#onChange) this.#onChange(this.value);
        } catch (error) {
          DB.Toast.error(error.message);
        } finally {
          input.remove();
          if (this.#input === input) this.#input = null;
        }
      });

      document.body.append(input);
      input.click();
    }

    /**
     * Drops one picture and repaints, promoting another to main if the main one went.
     * Used by: public/js/core/picker.js:113 (this.#remove())
     */
    #remove(index) {
      this.#images.splice(index, 1);
      this.render();
      if (this.#onChange) this.#onChange(this.value);
    }
  }

  Object.assign(DB, { Picker, readImageFile });
})();
