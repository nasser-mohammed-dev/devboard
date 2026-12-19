// ============================================================
// js/pages/devtools.js — the styleguide, behind a sign-in and a second step
//
// Two gates, and neither is security: the page needs an account like the
// others, and the panel behind it needs an explicit unlock that lasts for the
// tab. Everything runs in the browser, so anyone who wants in can open the
// console and take the panel apart. The page says so, plainly.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Accent, Auth, BasePage, Modal, Prefs, Toast, clearNode, el, qs, t } =
    DB;

  const UNLOCK_KEY = "devboard:devtools-unlocked";

  /**
   * The styleguide and developer tools page: the components, the storage view, the export and the reset,
   * behind a lock.
   * Used by: public/js/pages/devtools.js:229 (DevtoolsPage (passed as a value))
   */
  class DevtoolsPage extends BasePage {
    /**
     * Paints the page, locked or unlocked according to the session flag.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    mount() {
      this.render();
    }

    /**
     * The unlock form, the export, reset and clear buttons, all through one delegated listener.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      // Anonymous click listener on this.root, inside DevtoolsPage.bind.
      this.root.addEventListener("click", (event) => {
        if (event.target.closest("[data-unlock]")) {
          sessionStorage.setItem(UNLOCK_KEY, "1");
          this.render();
        } else if (event.target.closest("[data-lock]")) {
          sessionStorage.removeItem(UNLOCK_KEY);
          this.render();
        } else if (event.target.closest("[data-export]")) {
          this.#export();
        } else if (event.target.closest("[data-reset]")) {
          this.#reset();
        } else if (event.target.closest("[data-clear]")) {
          this.#clear();
        }
      });
    }

    /**
     * Whether the tools were unlocked in this tab; sessionStorage, so closing the tab locks them again.
     * Used by: no proven call site; same name reached through a variable at public/js/pages/devtools.js:74 (x.unlocked (receiver not checked))
     */
    get unlocked() {
      return sessionStorage.getItem(UNLOCK_KEY) === "1";
    }

    /**
     * Paints the locked panel or the full styleguide, depending on the lock.
     * Used by: public/js/pages/devtools.js:31 (this.render()), public/js/pages/devtools.js:43 (this.render()), public/js/pages/devtools.js:46 (this.render())
     */
    render() {
      clearNode(this.root).append(
        el(
          "div",
          { class: "db-page__head" },
          el("h1", { class: "db-page__title" }, t("devtools.title")),
          el("p", { class: "db-page__subtitle" }, t("devtools.subtitle")),
        ),
        this.unlocked ? this.#tools() : this.#lock(),
      );
    }

    /**
     * The second step: signed in is not the same as here on purpose
     * Used by: public/js/pages/devtools.js:74 (this.#lock())
     */
    #lock() {
      return el(
        "section",
        { class: "db-lock" },
        el("span", { class: "db-lock__icon material-icons" }, "key"),
        el("h2", { class: "db-lock__title" }, t("devtools.lockTitle")),
        el("p", { class: "db-lock__text" }, t("devtools.lockText")),
        el("p", { class: "db-lock__warning" }, t("devtools.honest")),
        el(
          "button",
          { class: "db-btn", type: "button", dataset: { unlock: "" } },
          el("span", { class: "material-icons" }, "lock_open"),
          t("devtools.unlock"),
        ),
      );
    }

    /**
     * One titled section of the styleguide with its children.
     * Used by: public/js/pages/devtools.js:112 (this.#block()), public/js/pages/devtools.js:119 (this.#block()), public/js/pages/devtools.js:124 (this.#block()), public/js/pages/devtools.js:130 (this.#block()), +1 more in docs/CODE-MAP.md
     */
    #block(titleKey, ...children) {
      return el(
        "section",
        { class: "db-card db-sg" },
        el("h2", { class: "db-card__title" }, t(titleKey)),
        ...children,
      );
    }

    /**
     * The buttons, badges, icons, accents and form controls sections of the styleguide.
     * Used by: public/js/pages/devtools.js:74 (this.#tools())
     */
    #tools() {
      return el(
        "div",
        {},
        el(
          "div",
          { class: "db-toolbar" },
          el("p", { class: "db-item__meta" }, t("devtools.unlockedNote")),
          el(
            "button",
            {
              class: "db-btn db-btn--ghost db-btn--sm",
              type: "button",
              dataset: { lock: "" },
            },
            el("span", { class: "material-icons" }, "lock"),
            t("devtools.lock"),
          ),
        ),
        this.#block(
          "devtools.buttons",
          el(
            "div",
            { class: "db-sg__row" },
            el(
              "button",
              { class: "db-btn", type: "button" },
              t("devtools.primary"),
            ),
            el(
              "button",
              { class: "db-btn db-btn--ghost", type: "button" },
              t("devtools.ghost"),
            ),
            el(
              "button",
              { class: "db-btn db-btn--danger", type: "button" },
              t("devtools.danger"),
            ),
            el(
              "button",
              { class: "db-btn db-btn--sm", type: "button" },
              t("devtools.small"),
            ),
            el(
              "button",
              { class: "db-btn", type: "button", disabled: true },
              t("devtools.disabled"),
            ),
          ),
        ),
        this.#block(
          "devtools.forms",
          el(
            "div",
            { class: "db-sg__grid" },
            el(
              "label",
              { class: "db-field" },
              t("form.title"),
              el("input", {
                class: "db-input",
                type: "text",
                placeholder: t("devtools.placeholder"),
              }),
            ),
            el(
              "label",
              { class: "db-field" },
              t("form.category"),
              el(
                "select",
                { class: "db-select" },
                el("option", {}, t("common.all")),
              ),
            ),
            el(
              "label",
              { class: "db-field" },
              t("form.description"),
              el("textarea", { class: "db-input", rows: 2 }),
            ),
          ),
        ),
        this.#block(
          "devtools.badges",
          el(
            "div",
            { class: "db-sg__row" },
            el("span", { class: "db-badge" }, t("devtools.neutral")),
            el(
              "span",
              { class: "db-badge db-badge--success" },
              t("team.statusActive"),
            ),
            el(
              "span",
              { class: "db-badge db-badge--warning" },
              t("team.statusSuspended"),
            ),
            el(
              "span",
              { class: "db-badge db-badge--danger" },
              t("devtools.danger"),
            ),
          ),
        ),
        this.#block(
          "devtools.icons",
          el(
            "div",
            { class: "db-sg__row" },
            // Anonymous per-item callback for 'star'].map(), inside DevtoolsPage.#tools.
            ...["dashboard", "rss_feed", "view_quilt", "groups", "star"].map(
              (icon) => el("span", { class: "material-icons" }, icon),
            ),
            el("i", { class: "fa-solid fa-layer-group" }),
            el("i", { class: "bi bi-grid-3x3-gap" }),
          ),
        ),
        this.#block(
          "devtools.accents",
          // Anonymous per-item callback for ...Accent.list.map(), inside DevtoolsPage.#tools.
          el(
            "div",
            { class: "db-sg__swatches" },
            ...Accent.list.map((accent) =>
              el(
                "div",
                { class: "db-sg__swatch" },
                el("span", {
                  class: "db-sg__dot",
                  style: `--swatch:${accent.color}`,
                }),
                t(`accent.${accent.key}`),
              ),
            ),
          ),
        ),
        this.#utilities(),
      );
    }

    /**
     * The storage section: every key this app owns and what it holds.
     * Used by: public/js/pages/devtools.js:142 (this.#utilities())
     */
    #utilities() {
      const keys = Prefs.keys;
      // Anonymous per-item callback for keys.map(), inside DevtoolsPage.#utilities.
      const rows = keys.map((key) =>
        el(
          "div",
          { class: "db-storage__row" },
          el("span", { class: "db-storage__key" }, key),
          el(
            "span",
            { class: "db-storage__size" },
            t("devtools.bytes", {
              count: (localStorage.getItem(key) ?? "").length,
            }),
          ),
        ),
      );

      return el(
        "section",
        { class: "db-card db-sg" },
        el("h2", { class: "db-card__title" }, t("devtools.utilities")),
        el("p", { class: "db-card__hint" }, t("devtools.storageHint")),
        el(
          "div",
          { class: "db-storage" },
          keys.length === 0
            ? el("p", { class: "db-storage__empty" }, t("devtools.noKeys"))
            : rows,
        ),
        el(
          "div",
          { class: "db-tools__actions" },
          el(
            "button",
            {
              class: "db-btn db-btn--ghost",
              type: "button",
              dataset: { export: "" },
            },
            el("span", { class: "material-icons" }, "download"),
            t("devtools.export"),
          ),
          el(
            "button",
            {
              class: "db-btn db-btn--ghost",
              type: "button",
              dataset: { reset: "" },
            },
            el("span", { class: "material-icons" }, "restart_alt"),
            t("devtools.reset"),
          ),
          el(
            "button",
            {
              class: "db-btn db-btn--danger",
              type: "button",
              dataset: { clear: "" },
            },
            el("span", { class: "material-icons" }, "delete_forever"),
            t("devtools.clear"),
          ),
        ),
        el("p", { class: "db-card__hint" }, t("devtools.honest")),
      );
    }

    /**
     * A JSON file of every key this app owns, downloaded from the browser
     * Used by: public/js/pages/devtools.js:48 (this.#export())
     */
    #export() {
      const dump = {};
      for (const key of Prefs.keys) dump[key] = localStorage.getItem(key);
      const blob = new Blob([JSON.stringify(dump, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = el("a", { href: url, download: "devboard-export.json" });
      link.click();
      URL.revokeObjectURL(url);
      Toast.success(t("devtools.exported"));
    }

    /**
     * Puts the sample data back for this account: entries and team only
     * Used by: public/js/pages/devtools.js:50 (this.#reset())
     */
    #reset() {
      const id = Auth.instance.current?.id;
      if (!id) return;
      localStorage.removeItem(`devboard:entries:${id}`);
      localStorage.removeItem(`devboard:team:${id}`);
      Toast.success(t("devtools.resetDone"));
      // Anonymous timer callback for setTimeout(), inside DevtoolsPage.#reset.
      window.setTimeout(() => window.location.reload(), 600);
    }

    /**
     * Removes every key this app owns after a confirmation dialog.
     * Used by: public/js/pages/devtools.js:52 (this.#clear())
     */
    #clear() {
      Modal.open({
        title: t("devtools.clear"),
        body: el("p", {}, t("settings.deleteText")),
        actions: [
          // Anonymous onClick handler of a button, inside DevtoolsPage.#clear.
          el(
            "button",
            {
              class: "db-btn db-btn--ghost",
              type: "button",
              onClick: () => Modal.close(),
            },
            t("common.cancel"),
          ),
          el(
            "button",
            {
              class: "db-btn db-btn--danger",
              type: "button",
              dataset: { confirmDelete: "" },
              // Anonymous onClick handler of a button, inside DevtoolsPage.#clear.
              onClick: () => {
                Prefs.clearAll();
                window.location.href = "login.html";
              },
            },
            t("settings.deleteConfirm"),
          ),
        ],
      });
    }
  }

  BasePage.boot(DevtoolsPage);
})();
