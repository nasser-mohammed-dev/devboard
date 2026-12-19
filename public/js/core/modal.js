// ============================================================
// js/core/modal.js — one modal at a time
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { el, qs, t } = DB;

  /**
   * One modal at a time, built from a title, a body and buttons
   * Used by: public/js/core/modal.js:23 (Modal.close()), public/js/core/modal.js:49 (Modal.close()), public/js/core/modal.js:66 (Modal (from DB)), public/js/pages/devtools.js:208 (Modal.open()), +34 more in docs/CODE-MAP.md
   */
  class Modal {
    static #root = null;

    /**
     * Opens the dialog, replacing any dialog already open, and returns the panel so a caller can fill it.
     * Used by: public/js/pages/devtools.js:208 (Modal.open()), public/js/pages/my-feeds.js:97 (Modal.open()), public/js/pages/profile.js:134 (Modal.open()), public/js/pages/settings.js:164 (Modal.open()), +6 more in docs/CODE-MAP.md
     */
    static open({ title = "", body = null, actions = [] } = {}) {
      Modal.close();
      const dialog = el(
        "div",
        {
          class: "db-modal",
          attrs: { role: "dialog", "aria-modal": "true", "aria-label": title },
        },
        el(
          "div",
          { class: "db-modal__card" },
          el(
            "header",
            { class: "db-modal__head" },
            el("h2", { class: "db-modal__title" }, title),
            el(
              "button",
              {
                class: "db-btn db-btn--ghost db-btn--icon",
                type: "button",
                attrs: { "aria-label": t("common.close") },
                dataset: { modalClose: "" },
              },
              el("span", { class: "material-icons" }, "close"),
            ),
          ),
          el("div", { class: "db-modal__body" }, body),
          actions.length > 0
            ? el("footer", { class: "db-modal__foot" }, ...actions)
            : null,
        ),
      );

      Modal.#root = el(
        "div",
        { class: "db-modal__backdrop", dataset: { modalBackdrop: "" } },
        dialog,
      );
      // Anonymous click listener on Modal.#root, inside Modal.open.
      Modal.#root.addEventListener("click", (event) => {
        if (
          event.target.closest("[data-modal-close]") ||
          event.target === Modal.#root
        )
          Modal.close();
      });
      document.body.append(Modal.#root);
      qs("input, select, textarea, button", dialog)?.focus();
      return dialog;
    }

    /**
     * Removes the dialog and its backdrop and clears the reference.
     * Used by: public/js/core/modal.js:23 (Modal.close()), public/js/core/modal.js:49 (Modal.close()), public/js/pages/devtools.js:213 (Modal.close()), public/js/pages/my-feeds.js:102 (Modal.close()), +13 more in docs/CODE-MAP.md
     */
    static close() {
      Modal.#root?.remove();
      Modal.#root = null;
    }
  }

  Object.assign(DB, { Modal });
})();
