// ============================================================
// js/core/table.js — what a table page needs in more than one place
//
// A state block (empty list, failed request), the page count, and the pager
// used by the two pages that keep their list in the browser instead of asking
// the API for one page at a time.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { el, t } = DB;

  /**
   * The shared table furniture: an empty/failed state block, page arithmetic, a slice of rows and the pager.
   * Used by: public/js/core/table.js:58 (Table.pages()), public/js/core/table.js:93 (Table (from DB)), public/js/core/base-page.js:74 (Table.state()), public/js/pages/feeds.js:68 (Table.onStep()), +18 more in docs/CODE-MAP.md
   */
  class Table {
    /**
     * The block shown when a list is empty or a request failed
     * Used by: public/js/core/base-page.js:74 (Table.state()), public/js/views/item-view.js:63 (Table.state())
     */
    static state({ icon = "inbox", title, text = "", action = null }) {
      return el(
        "div",
        { class: "db-state" },
        el("span", { class: "db-state__icon material-icons" }, icon),
        el("h3", { class: "db-state__title" }, title),
        text ? el("p", { class: "db-state__text" }, text) : null,
        action,
      );
    }

    /**
     * How many pages a total makes with a page size
     * Used by: public/js/core/table.js:58 (Table.pages())
     */
    static pages(total, limit) {
      return Math.max(1, Math.ceil((total ?? 0) / limit));
    }

    /**
     * "Showing 1–10 of 240" for a pager label
     * Used by: not called anywhere in this project
     */
    static range(page, limit, total) {
      const from = total === 0 ? 0 : (page - 1) * limit + 1;
      const to = Math.min(page * limit, total);
      return { from, to, total };
    }

    /**
     * One page of a list held in memory, clamped to the pages it really has
     * Used by: public/js/pages/feeds.js:166 (Table.slice()), public/js/pages/my-feeds.js:132 (Table.slice()), public/js/pages/users.js:85 (Table.slice()), public/js/views/entry-page.js:174 (Table.slice())
     */
    static slice(rows, page, limit) {
      const pages = Table.pages(rows.length, limit);
      const current = Math.min(Math.max(1, page), pages);
      return {
        page: current,
        pages,
        total: rows.length,
        rows: rows.slice((current - 1) * limit, current * limit),
      };
    }

    /**
     * Paints a pager: "Page 2 of 8", and the two buttons at the ends
     * Used by: public/js/pages/feeds.js:183 (Table.paint()), public/js/pages/my-feeds.js:156 (Table.paint()), public/js/pages/users.js:102 (Table.paint()), public/js/views/entry-page.js:209 (Table.paint())
     */
    static paint(pager, { page, pages }) {
      if (!pager) return;
      pager.querySelector("[data-pager-page]").textContent = t("common.page", {
        page,
        pages,
      });
      pager.querySelector("[data-pager-prev]").disabled = page <= 1;
      pager.querySelector("[data-pager-next]").disabled = page >= pages;
    }

    /**
     * Wires a pager's two buttons; the callback receives +1 or -1
     * Used by: public/js/pages/feeds.js:68 (Table.onStep()), public/js/pages/my-feeds.js:65 (Table.onStep()), public/js/pages/users.js:63 (Table.onStep()), public/js/views/entry-page.js:85 (Table.onStep())
     */
    static onStep(pager, step) {
      // Anonymous click listener on pager, inside Table.onStep.
      pager.addEventListener("click", (event) => {
        const next = event.target.closest("[data-pager-next]");
        const previous = event.target.closest("[data-pager-prev]");
        if (next || previous) step(next ? 1 : -1);
      });
    }
  }

  Object.assign(DB, { Table });
})();
