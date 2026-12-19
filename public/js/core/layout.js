// ============================================================
// js/core/layout.js — the shell: sidebar, header, drawer
//
// Everything here builds DOM by hand with el(), so the markup stays out of the
// HTML files and every node is created in one place. The nav comes from
// core/nav.js and the account from core/account-menu.js; this file owns the
// frame around them and the drawer on a narrow screen.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Accent, AccountMenu, NAV, Theme, el, qs, t } = DB;

  /**
   * The shell around every page: the sidebar with its groups, the header row, the account chip and the drawer
   * on small screens.
   * Used by: public/js/core/layout.js:34 (new Layout), public/js/core/layout.js:77 (Layout.instance), public/js/core/layout.js:123 (Layout.instance), public/js/core/layout.js:189 (Layout (from DB)), +3 more in docs/CODE-MAP.md
   */
  class Layout {
    static #instance = null;

    #shell;
    #sidebar;
    #header;
    #open = false;

    /**
     * The single shared layout object.
     * Used by: public/js/core/layout.js:77 (Layout.instance), public/js/core/layout.js:123 (Layout.instance), public/js/core/account-menu.js:62 (Layout.instance), public/js/core/base-page.js:37 (Layout.instance)
     */
    static get instance() {
      if (!Layout.#instance) Layout.#instance = new Layout();
      return Layout.#instance;
    }

    /**
     * Builds the sidebar and the header for the current page
     * Used by: public/js/core/base-page.js:37 (Layout.instance.mount())
     */
    mount() {
      this.#shell = qs(".db-shell");
      this.#sidebar = qs(".db-sidebar");
      this.#header = qs(".db-header");
      if (!this.#shell || !this.#sidebar || !this.#header) return this;

      this.#sidebar.append(
        this.#brand(),
        this.#nav(),
        el("div", { class: "db-chip", dataset: { chip: "" } }),
      );
      this.#header.append(...this.#row());
      AccountMenu.mount({
        chip: qs("[data-chip]"),
        host: qs("[data-account-host]"),
      });
      this.#bind();
      Theme.apply();
      Accent.apply();
      return this;
    }

    /**
     * The brand block at the top of the sidebar, with the button that closes the drawer on a phone.
     * Used by: public/js/core/layout.js:48 (this.#brand())
     */
    #brand() {
      // The brand and the way out of the drawer. The close button is hidden by
      // CSS wherever the sidebar is a fixed column, so it only exists on a
      // screen where the panel really is a drawer over the page.
      return el(
        "div",
        { class: "db-sidebar__head" },
        el(
          "a",
          { class: "db-brand", href: "index.html" },
          el(
            "span",
            { class: "db-brand__mark material-icons" },
            "space_dashboard",
          ),
          el(
            "span",
            { class: "db-brand__text" },
            el("span", { class: "db-brand__name" }, t("app.name")),
            el("span", { class: "db-brand__tagline" }, t("app.tagline")),
          ),
        ),
        el(
          "button",
          {
            class: "db-btn db-btn--ghost db-btn--icon db-sidebar__close",
            type: "button",
            attrs: { "aria-label": t("common.close") },
            dataset: { menuClose: "" },
            // Anonymous onClick handler of a button, inside Layout.#brand.
            onClick: () => Layout.instance.toggleMenu(false),
          },
          el("span", { class: "material-icons" }, "close"),
        ),
      );
    }

    /**
     * The navigation itself: one group per section of core/nav.js, with the current page marked.
     * Used by: public/js/core/layout.js:48 (this.#nav())
     */
    #nav() {
      const here = window.location.pathname.split("/").pop() || "index.html";
      const nav = el("nav", {
        class: "db-nav",
        attrs: { id: "db-nav", "aria-label": t("nav.label") },
      });

      for (const group of NAV) {
        const list = el("ul", { class: "db-nav__list" });
        for (const item of group.items) {
          const active = item.href === here;
          list.append(
            el(
              "li",
              { class: "db-nav__item" },
              el(
                "a",
                {
                  class: `db-nav__link${active ? " is-active" : ""}`,
                  href: item.href,
                  attrs: active ? { "aria-current": "page" } : {},
                },
                el("span", { class: "material-icons" }, item.icon),
                el("span", {}, t(item.labelKey)),
              ),
            ),
          );
        }
        nav.append(el("p", { class: "db-nav__group" }, t(group.group)), list);
      }
      return nav;
    }

    /**
     * The header row: the page title from data-title-key, the drawer button and the account chip.
     * Used by: public/js/core/layout.js:49 (this.#row())
     */
    #row() {
      const titleKey = document.documentElement.dataset.titleKey;
      const title = titleKey ? t(titleKey) : t("app.name");
      document.title = `${title} · ${t("app.name")}`;

      return [
        el(
          "button",
          {
            class: "db-btn db-btn--ghost db-btn--icon db-header__menu",
            type: "button",
            dataset: { menuToggle: "" },
            attrs: {
              "aria-label": t("header.menu"),
              "aria-expanded": "false",
              "aria-controls": "db-nav",
            },
            // Anonymous onClick handler of a button, inside Layout.#row.
            onClick: () => Layout.instance.toggleMenu(),
          },
          el("span", { class: "material-icons" }, "menu"),
        ),
        el("h1", { class: "db-header__title" }, title),
        el(
          "div",
          { class: "db-header__actions" },
          // The header carries one way into the preferences: the gear
          el(
            "a",
            {
              class: "db-btn db-btn--ghost db-btn--icon",
              href: "settings.html",
              dataset: { settingsEntry: "" },
              attrs: {
                "aria-label": t("nav.settings"),
                title: t("nav.settings"),
              },
            },
            el("span", { class: "material-icons" }, "settings"),
          ),
          el("div", { class: "db-account", dataset: { accountHost: "" } }),
        ),
      ];
    }

    /**
     * The nav drawer: a drawer below the medium breakpoint, nothing above it
     * Used by: public/js/core/layout.js:77 (Layout.instance.toggleMenu()), public/js/core/layout.js:123 (Layout.instance.toggleMenu()), public/js/core/layout.js:171 (this.toggleMenu()), public/js/core/layout.js:177 (this.toggleMenu())
     */
    toggleMenu(force) {
      this.#open = force === undefined ? !this.#open : Boolean(force);
      this.#shell?.classList.toggle("is-menu-open", this.#open);
      qs("[data-menu-toggle]")?.setAttribute(
        "aria-expanded",
        String(this.#open),
      );
      return this;
    }

    /**
     * The account dropdown in the header, independent of the drawer
     * Used by: public/js/core/layout.js:178 (this.toggleAccount()), public/js/core/layout.js:184 (this.toggleAccount()), public/js/core/account-menu.js:62 (Layout.instance.toggleAccount())
     */
    toggleAccount(force) {
      const shell = this.#shell;
      if (!shell) return this;
      const open =
        force === undefined
          ? !shell.classList.contains("is-account-open")
          : Boolean(force);
      shell.classList.toggle("is-account-open", open);
      qs("[data-account-toggle]")?.setAttribute("aria-expanded", String(open));
      return this;
    }

    /**
     * The shell's delegated listeners: the backdrop, the drawer button, Escape, and clicks outside the
     * account menu.
     * Used by: public/js/core/layout.js:51 (this.#bind())
     */
    #bind() {
      // A click on the backdrop closes the drawer
      // Anonymous click listener on this.#shell, inside Layout.#bind.
      this.#shell.addEventListener("click", (event) => {
        if (event.target.classList.contains("db-backdrop"))
          this.toggleMenu(false);
      });
      // Escape closes it too, which is what a drawer is expected to do
      // Anonymous keydown listener on document, inside Layout.#bind.
      document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        if (this.#open) this.toggleMenu(false);
        this.toggleAccount(false);
      });
      // A click anywhere outside the account block closes its dropdown
      // Anonymous click listener on document, inside Layout.#bind.
      document.addEventListener("click", (event) => {
        if (event.target.closest(".db-account")) return;
        this.toggleAccount(false);
      });
    }
  }

  Object.assign(DB, { Layout });
})();
