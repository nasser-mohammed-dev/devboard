// ============================================================
// js/core/theme.js — light and dark, and the accent colour
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { el, t } = DB;

  const THEME_KEY = "devboard:theme";
  const ACCENT_KEY = "devboard:accent";

  /** The five accents, with the colour the swatch shows */
  const ACCENTS = [
    { key: "indigo", color: "#4f46e5" },
    { key: "teal", color: "#0d9488" },
    { key: "amber", color: "#b45309" },
    { key: "rose", color: "#be123c" },
    { key: "blue", color: "#2563eb" },
  ];

  /** Light and dark, remembered per browser */
  const Theme = {
    /**
     * The stored theme, light when nothing valid is stored.
     * Used by: public/js/core/theme.js:37 (Theme.current), public/js/core/theme.js:63 (Theme.current), public/js/pages/settings.js:73 (Theme.current)
     */
    get current() {
      return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    },

    /**
     * Puts the theme on the document, for both this app's CSS and Bootstrap's data-bs-theme.
     * Used by: public/js/core/theme.js:54 (Theme.apply()), public/js/core/theme.js:63 (Theme.apply()), public/js/core/layout.js:52 (Theme.apply())
     */
    apply(theme = Theme.current) {
      document.documentElement.dataset.theme = theme;
      document.documentElement.dataset.bsTheme = theme;
      for (const button of document.querySelectorAll("[data-theme-pick]")) {
        const active = button.dataset.themePick === theme;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      }
    },

    /**
     * Stores and applies a new theme.
     * Used by: public/js/pages/settings.js:79 (Theme.set())
     */
    set(theme) {
      const next = theme === "dark" ? "dark" : "light";
      localStorage.setItem(THEME_KEY, next);
      Theme.apply(next);
      return next;
    },

    /**
     * Called by the head script before the first paint
     * Used by: not called anywhere in this project
     */
    init() {
      Theme.apply(Theme.current);
      Accent.apply();
    },
  };

  /**
   * The accent colour. One custom property, --db-accent, plus its strong and
   * soft variants, so every component follows without a single override.
   */
  const Accent = {
    list: ACCENTS,

    /**
     * The stored accent, indigo when nothing valid is stored.
     * Used by: public/js/core/theme.js:89 (Accent.current), public/js/core/theme.js:104 (Accent.current), public/js/core/theme.js:124 (Accent.current)
     */
    get current() {
      const stored = localStorage.getItem(ACCENT_KEY);
      // Anonymous per-item callback for ACCENTS.some(), inside Accent.current.
      return ACCENTS.some((accent) => accent.key === stored)
        ? stored
        : "indigo";
    },

    /**
     * Puts the accent on the document and marks the matching swatch button as pressed.
     * Used by: public/js/core/theme.js:64 (Accent.apply()), public/js/core/theme.js:106 (Accent.apply()), public/js/core/layout.js:53 (Accent.apply())
     */
    apply(key = Accent.current) {
      document.documentElement.dataset.accent = key;
      for (const button of document.querySelectorAll("[data-accent-pick]")) {
        const active = button.dataset.accentPick === key;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      }
    },

    /**
     * Stores and applies a new accent, ignoring an unknown key.
     * Used by: public/js/core/theme.js:127 (Accent.set())
     */
    set(key) {
      // Anonymous per-item callback for ACCENTS.some(), inside Accent.set.
      if (!ACCENTS.some((accent) => accent.key === key)) return Accent.current;
      localStorage.setItem(ACCENT_KEY, key);
      Accent.apply(key);
      return key;
    },

    /**
     * One button per accent, for the settings page
     * Used by: public/js/pages/settings.js:91 (Accent.buttons())
     */
    buttons() {
      // Anonymous per-item callback for ACCENTS.map(), inside Accent.buttons.
      return ACCENTS.map((accent) =>
        el("button", {
          class: "db-swatch",
          type: "button",
          dataset: { accentPick: accent.key },
          style: `--swatch:${accent.color}`,
          attrs: {
            "aria-label": t(`accent.${accent.key}`),
            title: t(`accent.${accent.key}`),
            "aria-pressed": String(Accent.current === accent.key),
          },
          // Anonymous onClick handler of an element, inside Accent.buttons.
          onClick: () => Accent.set(accent.key),
        }),
      );
    },
  };

  Object.assign(DB, { Theme, Accent });
})();
