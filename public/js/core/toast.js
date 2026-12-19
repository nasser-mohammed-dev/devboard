// ============================================================
// js/core/toast.js — the small messages in the corner
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { el, t } = DB;

  /**
   * Small messages in the corner; they remove themselves
   * Used by: public/js/core/toast.js:35 (Toast.#mount()), public/js/core/toast.js:59 (Toast.show()), public/js/core/toast.js:67 (Toast.show()), public/js/core/toast.js:71 (Toast (from DB)), +44 more in docs/CODE-MAP.md
   */
  class Toast {
    static #host = null;

    /**
     * Creates the toast host once and appends it to the document.
     * Used by: public/js/core/toast.js:35 (Toast.#mount())
     */
    static #mount() {
      if (!Toast.#host) {
        Toast.#host = el("div", {
          class: "db-toasts",
          attrs: { role: "status", "aria-live": "polite" },
        });
        document.body.append(Toast.#host);
      }
      return Toast.#host;
    }

    /**
     * Shows one message of the given type and removes it after a few seconds.
     * Used by: public/js/core/toast.js:59 (Toast.show()), public/js/core/toast.js:67 (Toast.show())
     */
    static show(message, type = "success") {
      const host = Toast.#mount();
      const toast = el(
        "div",
        { class: `db-toast db-toast--${type}` },
        el(
          "span",
          { class: "material-icons" },
          type === "error" ? "error" : "check_circle",
        ),
        el("p", { class: "db-toast__text" }, message),
        el(
          "button",
          {
            class: "db-toast__close",
            type: "button",
            attrs: { "aria-label": t("common.dismiss") },
            // Anonymous onClick handler of a button, inside Toast.show.
            onClick: () => toast.remove(),
          },
          el("span", { class: "material-icons" }, "close"),
        ),
      );
      host.append(toast);
      // Anonymous timer callback for setTimeout(), inside Toast.show.
      setTimeout(() => toast.remove(), 4200);
    }

    /**
     * A success message, the one most actions show.
     * Used by: public/js/core/account-menu.js:112 (Toast.success()), public/js/core/star.js:95 (Toast.success()), public/js/pages/devtools.js:186 (Toast.success()), public/js/pages/devtools.js:198 (Toast.success()), +20 more in docs/CODE-MAP.md
     */
    static success(message) {
      Toast.show(message, "success");
    }

    /**
     * An error message that stays a little longer than a success.
     * Used by: public/js/core/picker.js:153 (Toast.error()), public/js/core/star.js:77 (Toast.error()), public/js/pages/profile.js:88 (Toast.error()), public/js/pages/profile.js:99 (Toast.error()), +1 more in docs/CODE-MAP.md
     */
    static error(message) {
      Toast.show(message, "error");
    }
  }

  Object.assign(DB, { Toast });
})();
