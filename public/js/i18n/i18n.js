// ============================================================
// js/i18n/i18n.js — English and French, no library
//
// The two dictionaries are plain objects in en.js and fr.js. Static text in
// the HTML carries data-i18n="key"; text built in JavaScript calls t('key').
// Switching the language saves the choice and reloads the page, so every
// string is rebuilt once instead of being patched in twenty places.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const LANG_KEY = "devboard:lang";
  const LANGS = ["en", "fr"];

  const stored = localStorage.getItem(LANG_KEY);
  let lang = LANGS.includes(stored) ? stored : "en";

  /**
   * One key, in the current language, then English, then the key itself
   * Used by: public/js/i18n/i18n.js:35 (t()), public/js/i18n/i18n.js:36 (t()), public/js/i18n/i18n.js:37 (t()), public/js/i18n/i18n.js:50 (t (passed as a value)), +350 more in docs/CODE-MAP.md
   */
  function t(key, vars = {}) {
    const text = DB[lang]?.[key] ?? DB.en?.[key] ?? key;
    // Anonymous callback passed to replace(), inside t.
    return String(text).replace(/\{(\w+)\}/g, (match, name) =>
      name in vars ? String(vars[name]) : match,
    );
  }

  /**
   * Fills every tagged node under `root`
   * Used by: public/js/i18n/i18n.js:51 (apply (passed as a value)), public/js/core/theme.js:37 (apply()), public/js/core/theme.js:89 (apply())
   */
  function apply(root = document) {
    for (const node of root.querySelectorAll("[data-i18n]"))
      node.textContent = t(node.dataset.i18n);
    for (const node of root.querySelectorAll("[data-i18n-placeholder]"))
      node.placeholder = t(node.dataset.i18nPlaceholder);
    for (const node of root.querySelectorAll("[data-i18n-aria-label]"))
      node.setAttribute("aria-label", t(node.dataset.i18nAriaLabel));
    document.documentElement.lang = lang;
  }

  const I18n = {
    /**
     * The language in use right now, en or fr.
     * Used by: public/js/pages/settings.js:84 (I18n.lang)
     */
    get lang() {
      return lang;
    },

    t,
    apply,

    /**
     * Saves the choice and rebuilds the page in that language
     * Used by: public/js/pages/settings.js:87 (I18n.setLang())
     */
    setLang(next) {
      if (!LANGS.includes(next) || next === lang) return;
      lang = next;
      localStorage.setItem(LANG_KEY, next);
      window.location.reload();
    },
  };

  Object.assign(DB, { I18n, t });
})();
