// ============================================================
// js/core/base-page.js — what every page shares
//
// Each page file defines one class that extends BasePage and implements
// mount() and bind(). BasePage owns the order: build the shell, translate the
// static text, run the gate, mount, bind, and turn any thrown error into a
// readable state with a retry button.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { ApiError, Auth, I18n, Layout, Table, el, clearNode, qs, t } = DB;

  /**
   * What every page shares: the shell, the language pass, the sign-in gate, the error panel and the boot
   * order mount() then bind().
   * Used by: public/js/core/base-page.js:107 (BasePage (from DB)), public/js/pages/content-item.js:28 (BasePage.boot()), public/js/pages/content.js:29 (BasePage.boot()), public/js/pages/dashboard.js:23 (extends BasePage), +41 more in docs/CODE-MAP.md
   */
  class BasePage {
    /**
     * Grabs the auth object and the page body element every subclass renders into.
     * Used by: public/js/views/entry-detail.js:29 (super() from a BasePage subclass), public/js/views/entry-page.js:34 (super() from a BasePage subclass)
     */
    constructor() {
      this.auth = Auth.instance;
      this.root = qs("[data-page-body]");
    }

    /**
     * Runs a page: build the shell, translate the static text, check the gate, then mount() and bind(),
     * turning any throw into a readable error panel.
     * Used by: public/js/core/base-page.js:103 (new PageClass().start())
     */
    async start() {
      Layout.instance.mount();
      I18n.apply();
      if (!this.guard()) return;
      try {
        await this.mount();
        if (typeof this.bind === "function") this.bind();
      } catch (error) {
        console.error(error.stack ?? error.message);
        // Anonymous callback passed to showError(), inside BasePage.start.
        this.showError(error, () => window.location.reload());
      }
    }

    /**
     * Pages that need an account carry data-requires-auth on <body>
     * Used by: public/js/core/base-page.js:39 (this.guard())
     */
    guard() {
      if (document.body.dataset.requiresAuth !== "true" || this.auth.isSignedIn)
        return true;
      this.renderGate();
      return false;
    }

    /**
     * The panel a visitor sees instead of the page, built in core/settings.js
     * Used by: public/js/core/base-page.js:56 (this.renderGate())
     */
    renderGate() {
      const next = window.location.pathname.split("/").pop();
      clearNode(this.root).append(DB.Settings.gatePanel({ next, back: true }));
    }

    /**
     * A message block for an empty list or a failed request
     * Used by: public/js/core/base-page.js:84 (this.stateBlock())
     */
    stateBlock(options) {
      return Table.state(options);
    }

    /**
     * Turns any failure into the same block, with a retry button
     * Used by: public/js/core/base-page.js:46 (this.showError())
     */
    showError(error, retry) {
      const message =
        error instanceof ApiError ? error.userMessage : error.message;
      clearNode(this.root).append(
        this.stateBlock({
          icon: "cloud_off",
          title: t("common.errorTitle"),
          text: message,
          action: el(
            "button",
            {
              class: "db-btn db-btn--ghost",
              type: "button",
              onClick: retry,
            },
            el("span", { class: "material-icons" }, "refresh"),
            t("common.retry"),
          ),
        }),
      );
    }

    /**
     * Waits for the DOM, then runs the page
     * Used by: public/js/pages/content-item.js:28 (BasePage.boot()), public/js/pages/content.js:29 (BasePage.boot()), public/js/pages/dashboard.js:132 (BasePage.boot()), public/js/pages/devtools.js:229 (BasePage.boot()), +12 more in docs/CODE-MAP.md
     */
    static boot(PageClass) {
      // Anonymous DOMContentLoaded listener on document, inside BasePage.boot.
      document.addEventListener("DOMContentLoaded", () =>
        new PageClass().start(),
      );
    }
  }

  Object.assign(DB, { BasePage });
})();
