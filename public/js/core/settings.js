// ============================================================
// js/core/settings.js — the preferences this browser keeps
//
// Rows per page, and one view mode for each of the three list surfaces, kept
// apart on purpose: the feeds can be a list while Lists stays a grid. Theme,
// language and the accent have their own keys; everything this app owns starts
// with devboard:, which is also all "delete account data" may touch.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { el, loginUrl, registerUrl, t } = DB;

  const PAGE_KEY = "devboard:pageSize";
  const VIEW_PREFIX = "devboard:view:";
  const PREFIX = "devboard:";
  const SIZES = [10, 25, 50];
  const SECTIONS = ["feeds", "lists", "content"];
  const VIEWS = ["grid", "card", "list"];

  const Prefs = {
    sizes: SIZES,
    sections: SECTIONS,
    views: VIEWS,

    /**
     * Rows per page, and 10 when nothing valid is stored
     * Used by: public/js/core/settings.js:43 (Prefs.pageSize), public/js/pages/feeds.js:166 (Prefs.pageSize), public/js/pages/my-feeds.js:132 (Prefs.pageSize), public/js/pages/settings.js:127 (Prefs.pageSize), +2 more in docs/CODE-MAP.md
     */
    get pageSize() {
      const stored = Number(localStorage.getItem(PAGE_KEY));
      return SIZES.includes(stored) ? stored : 10;
    },

    /**
     * Stores a new page size when it is one of the offered values.
     * Used by: public/js/pages/settings.js:132 (Prefs.setPageSize())
     */
    setPageSize(size) {
      const next = Number(size);
      if (!SIZES.includes(next)) return Prefs.pageSize;
      localStorage.setItem(PAGE_KEY, String(next));
      return next;
    },

    /**
     * The view mode of one surface: feeds, lists or content
     * Used by: public/js/core/settings.js:62 (Prefs.view()), public/js/core/view-switch.js:38 (Prefs.view()), public/js/core/view-switch.js:68 (Prefs.view()), public/js/pages/feeds.js:170 (Prefs.view()), +3 more in docs/CODE-MAP.md
     */
    view(section) {
      const stored = localStorage.getItem(`${VIEW_PREFIX}${section}`);
      return VIEWS.includes(stored) ? stored : "grid";
    },

    /**
     * Stores the list/grid choice for one section, ignoring an unknown section or mode.
     * Used by: public/js/core/view-switch.js:49 (Prefs.setView()), public/js/pages/settings.js:112 (Prefs.setView())
     */
    setView(section, mode) {
      if (!SECTIONS.includes(section) || !VIEWS.includes(mode))
        return Prefs.view(section);
      localStorage.setItem(`${VIEW_PREFIX}${section}`, mode);
      return mode;
    },

    /**
     * Every key this app owns, and nothing else in the browser
     * Used by: public/js/core/settings.js:81 (Prefs.keys), public/js/pages/devtools.js:151 (Prefs.keys), public/js/pages/devtools.js:180 (Prefs.keys)
     */
    get keys() {
      // Anonymous per-item callback for Object.filter(), inside Prefs.keys.
      return Object.keys(localStorage).filter((key) => key.startsWith(PREFIX));
    },

    /**
     * The account, its pictures, its stars and the preferences
     * Used by: public/js/pages/devtools.js:220 (Prefs.clearAll()), public/js/pages/settings.js:176 (Prefs.clearAll())
     */
    clearAll() {
      const keys = Prefs.keys;
      for (const key of keys) localStorage.removeItem(key);
      return keys.length;
    },
  };

  /**
   * A row of buttons where exactly one is on
   * Used by: public/js/pages/settings.js:71 (Settings.choices()), public/js/pages/settings.js:82 (Settings.choices()), public/js/pages/settings.js:105 (Settings.choices()), public/js/pages/settings.js:125 (Settings.choices())
   */
  function choices({ name, options, current, onPick }) {
    return el(
      "div",
      { class: "db-choice", attrs: { role: "group" } },
      // Anonymous per-item callback for ...options.map(), inside choices.
      ...options.map((option) => {
        const active = String(option.value) === String(current);
        return el(
          "button",
          {
            class: `db-choice__btn${active ? " is-active" : ""}`,
            type: "button",
            dataset: { [name]: String(option.value) },
            attrs: { "aria-pressed": String(active) },
            // Anonymous onClick handler of a button, inside choices.
            onClick: () => onPick(option.value),
          },
          option.label,
        );
      }),
    );
  }

  /**
   * The panel a visitor sees where the account-only settings would be
   * Used by: public/js/core/settings.js:126 (gatePanel (passed as a value)), public/js/core/base-page.js:66 (Settings.gatePanel()), public/js/pages/settings.js:153 (Settings.gatePanel())
   */
  function gatePanel({ next = "index.html", back = false } = {}) {
    const login = loginUrl(next);
    return el(
      "section",
      { class: "db-gate", dataset: { authGate: "" } },
      el(
        "div",
        { class: "db-gate__card" },
        el("span", { class: "db-gate__icon material-icons" }, "lock"),
        el("h2", { class: "db-gate__title" }, t("gate.title")),
        el("p", { class: "db-gate__text" }, t("gate.text")),
        el(
          "div",
          { class: "db-gate__actions" },
          el(
            "a",
            { class: "db-btn", href: login },
            el("span", { class: "material-icons" }, "login"),
            t("gate.signin"),
          ),
          el(
            "a",
            { class: "db-btn db-btn--ghost", href: registerUrl(next) },
            el("span", { class: "material-icons" }, "person_add"),
            t("gate.create"),
          ),
        ),
        back
          ? el(
              "a",
              { class: "db-gate__back", href: "index.html" },
              t("gate.back"),
            )
          : null,
      ),
    );
  }

  Object.assign(DB, { Prefs, Settings: { choices, gatePanel } });
})();
