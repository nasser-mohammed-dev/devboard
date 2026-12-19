// ============================================================
// js/core/view-switch.js — grid, card or list, per surface
//
// One component for the three buttons, and one place that remembers the
// choice: the feeds, Lists and Content each keep their own mode, so switching
// the feeds to a list does not turn the Lists page into one.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Prefs, el, t } = DB;

  const MODES = [
    { key: "grid", icon: "grid_view", label: "view.grid" },
    { key: "card", icon: "view_agenda", label: "view.card" },
    { key: "list", icon: "view_list", label: "view.list" },
  ];

  /**
   * The list/grid switch above a collection, wired to the per-section preference.
   * Used by: public/js/core/view-switch.js:72 (ViewSwitch (from DB)), public/js/pages/feeds.js:40 (ViewSwitch.mount()), public/js/pages/my-feeds.js:33 (ViewSwitch.mount()), public/js/views/entry-page.js:47 (ViewSwitch.mount()), +3 more in docs/CODE-MAP.md
   */
  class ViewSwitch {
    /**
     * Fills `host` with the three buttons and reports every change
     * Used by: public/js/pages/feeds.js:40 (ViewSwitch.mount()), public/js/pages/my-feeds.js:33 (ViewSwitch.mount()), public/js/views/entry-page.js:47 (ViewSwitch.mount())
     */
    static mount(host, { section, onChange }) {
      if (!host) return null;
      /**
       * Paints the switch buttons into the host and marks the current mode; called again whenever the mode
       * changes.
       * Used by: public/js/core/view-switch.js:50 (render()), public/js/core/view-switch.js:59 (render()), public/js/core/view-switch.js:60 (render (passed as a value)), public/js/core/picker.js:103 (render()), +14 more in docs/CODE-MAP.md
       */
      const render = () => {
        const current = Prefs.view(section);
        // Anonymous per-item callback for host.map(), inside render.
        host.replaceChildren(
          ...MODES.map((mode) => {
            const active = mode.key === current;
            return el(
              "button",
              {
                class: `db-viewswitch__btn${active ? " is-active" : ""}`,
                type: "button",
                dataset: { view: mode.key },
                attrs: {
                  "aria-pressed": String(active),
                  "aria-label": t(mode.label),
                  title: t(mode.label),
                },
                // Anonymous onClick handler of a button, inside render.
                onClick: () => {
                  Prefs.setView(section, mode.key);
                  render();
                  if (onChange) onChange(mode.key);
                },
              },
              el("span", { class: "material-icons" }, mode.icon),
            );
          }),
        );
      };
      host.classList.add("db-viewswitch");
      host.setAttribute("role", "group");
      host.setAttribute("aria-label", t("view.label"));
      render();
      return { refresh: render };
    }

    /**
     * The current mode for one section, read from the preferences.
     * Used by: not called anywhere in this project
     */
    static mode(section) {
      return Prefs.view(section);
    }
  }

  Object.assign(DB, { ViewSwitch, VIEW_MODES: MODES });
})();
