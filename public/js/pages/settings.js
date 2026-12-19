// ============================================================
// js/pages/settings.js — the preferences, one card each
//
// Theme, language, the accent and the three view modes are free for a
// visitor. Rows per page and "delete account data" only make sense with an
// account, so those two give way to the same gate panel the pages use.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const {
    Accent,
    Auth,
    BasePage,
    I18n,
    Modal,
    Prefs,
    Settings,
    Theme,
    Toast,
    clearNode,
    el,
    qs,
    t,
  } = DB;

  const VIEW_ROWS = [
    {
      section: "feeds",
      label: "settings.viewFeeds",
      hint: "settings.viewFeedsHint",
    },
    {
      section: "lists",
      label: "settings.viewLists",
      hint: "settings.viewListsHint",
    },
    {
      section: "content",
      label: "settings.viewContent",
      hint: "settings.viewContentHint",
    },
  ];

  /**
   * The settings page: theme, language, accent, page size, the view per section, and the account actions.
   * Used by: public/js/pages/settings.js:186 (SettingsPage (passed as a value))
   */
  class SettingsPage extends BasePage {
    /**
     * Paints the page.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    mount() {
      this.render();
    }

    /**
     * The sign-out and delete-data buttons.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      const del = qs('[data-action="delete-data"]');
      // Anonymous click listener on if (del) del, inside SettingsPage.bind.
      if (del) del.addEventListener("click", () => this.#confirmDelete());

      const out = qs('[data-action="signout"]');
      // Anonymous click listener on if (out) out, inside SettingsPage.bind.
      if (out) out.addEventListener("click", () => this.#signOut());
    }

    /**
     * The last row of the page: it ends the session and leaves for the form
     * Used by: public/js/pages/settings.js:47 (this.#signOut())
     */
    #signOut() {
      Auth.instance.signOut();
      Toast.success(t("toast.signedOut"));
      window.location.href = "login.html";
    }

    /**
     * Paints every control group: theme, language, accent, page size, the view choices and the account rows.
     * Used by: public/js/pages/settings.js:33 (this.render())
     */
    render() {
      /**
       * The element one named setting control is painted into.
       * Used by: public/js/pages/settings.js:71 (host()), public/js/pages/settings.js:82 (host()), public/js/pages/settings.js:90 (host()), public/js/pages/settings.js:93 (host()), +17 more in docs/CODE-MAP.md
       */
      const host = (name) => qs(`[data-control="${name}"]`);

      clearNode(host("theme")).append(
        Settings.choices({
          name: "themePick",
          current: Theme.current,
          options: [
            { value: "light", label: t("settings.light") },
            { value: "dark", label: t("settings.dark") },
          ],
          // Anonymous onPick handler of an element, inside host.
          onPick: (value) => Theme.set(value),
        }),
      );

      clearNode(host("language")).append(
        Settings.choices({
          name: "langPick",
          current: I18n.lang,
          options: [
            { value: "en", label: "EN" },
            { value: "fr", label: "FR" },
          ],
          // Anonymous onPick handler of an element, inside host.
          onPick: (value) => I18n.setLang(value),
        }),
      );

      clearNode(host("accent")).append(
        el(
          "div",
          { class: "db-swatches", attrs: { role: "group" } },
          ...Accent.buttons(),
        ),
      );

      for (const row of VIEW_ROWS)
        this.#viewChoices(row.section, host(`view-${row.section}`));

      if (this.auth.isSignedIn) this.#rows();
      else this.#gate();
    }

    /**
     * One row of three buttons, redrawn in place after a pick
     * Used by: public/js/pages/settings.js:93 (this.#viewChoices()), public/js/pages/settings.js:114 (this.#viewChoices())
     */
    #viewChoices(section, target) {
      if (!target) return;
      clearNode(target).append(
        Settings.choices({
          name: `viewPick${section}`,
          current: Prefs.view(section),
          // Anonymous per-item callback for Prefs.views.map(), inside SettingsPage.#viewChoices.
          options: Prefs.views.map((mode) => ({
            value: mode,
            label: t(`view.${mode}`),
          })),
          // Anonymous onPick handler of an element, inside SettingsPage.#viewChoices.
          onPick: (value) => {
            Prefs.setView(section, value);
            Toast.success(t("settings.viewSaved"));
            this.#viewChoices(section, target);
          },
        }),
      );
    }

    /**
     * Rows per page: the pages read the value when they load
     * Used by: public/js/pages/settings.js:95 (this.#rows())
     */
    #rows() {
      const target = qs('[data-control="rows"]');
      clearNode(target).append(
        Settings.choices({
          name: "rowsPick",
          current: Prefs.pageSize,
          // Anonymous per-item callback for Prefs.sizes.map(), inside SettingsPage.#rows.
          options: Prefs.sizes.map((size) => ({
            value: size,
            label: String(size),
          })),
          // Anonymous onPick handler of an element, inside SettingsPage.#rows.
          onPick: (value) => {
            const size = Prefs.setPageSize(value);
            for (const button of target.querySelectorAll("[data-rows-pick]")) {
              const active = Number(button.dataset.rowsPick) === size;
              button.classList.toggle("is-active", active);
              button.setAttribute("aria-pressed", String(active));
            }
            Toast.success(t("settings.rowsSaved", { count: size }));
          },
        }),
      );
    }

    /**
     * A visitor keeps theme, language, the accent and the view modes
     * Used by: public/js/pages/settings.js:96 (this.#gate())
     */
    #gate() {
      const rows = [...document.querySelectorAll("[data-account-only]")];
      if (rows.length === 0) return;

      const block = el(
        "div",
        { class: "db-settings__gate" },
        el("p", { class: "db-settings__note" }, t("settings.gateNote")),
        Settings.gatePanel({ next: "settings.html" }),
      );

      rows[0].replaceWith(block);
      for (const row of rows.slice(1)) row.remove();
    }

    /**
     * Two steps: the modal first, then the keys. Only devboard:* is touched.
     * Used by: public/js/pages/settings.js:43 (this.#confirmDelete())
     */
    #confirmDelete() {
      Modal.open({
        title: t("settings.delete"),
        body: el("p", {}, t("settings.deleteText")),
        actions: [
          // Anonymous onClick handler of a button, inside SettingsPage.#confirmDelete.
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
              // Anonymous onClick handler of a button, inside SettingsPage.#confirmDelete.
              onClick: () => {
                Prefs.clearAll();
                Auth.instance.signOut();
                window.location.href = "login.html";
              },
            },
            t("settings.deleteConfirm"),
          ),
        ],
      });
    }
  }

  BasePage.boot(SettingsPage);
})();
