// ============================================================
// js/pages/feeds.js — the read-only feed, six sources, no writes anywhere
//
// Four sources answer over HTTP and two come from the bundled seed. The page
// only reads: there is no add, no edit and no delete on this surface, and the
// note under the tabs says where the data of the current tab comes from.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const {
    BasePage,
    FEED_SOURCES,
    FeedsClient,
    ItemView,
    Prefs,
    Star,
    Table,
    ViewSwitch,
    clearNode,
    debounce,
    el,
    qs,
    t,
  } = DB;

  /**
   * The read-only feeds page: one tab per source, the items of the chosen source, a search and a pager.
   * Used by: public/js/pages/feeds.js:188 (FeedsPage (passed as a value))
   */
  class FeedsPage extends BasePage {
    #source = "users";
    #query = "";
    #page = 1;
    #items = [];

    /**
     * Picks the source from ?source= when it is valid, paints the tabs and the note, then loads.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    async mount() {
      const wanted = new URLSearchParams(window.location.search).get("source");
      // Anonymous per-item callback for FEED_SOURCES.some(), inside FeedsPage.mount.
      if (FEED_SOURCES.some((source) => source.key === wanted))
        this.#source = wanted;

      this.host = qs("[data-items]");
      this.renderTabs();
      // Anonymous onChange handler of an element, inside FeedsPage.mount.
      ViewSwitch.mount(qs("[data-view-switch]"), {
        section: "feeds",
        onChange: () => this.render(),
      });
      await this.load();
    }

    /**
     * The stars, the tab clicks, the search box and the pager.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      Star.bind(this.root);

      // Anonymous click listener on qs('[data-sources]'), inside FeedsPage.bind.
      qs("[data-sources]").addEventListener("click", (event) => {
        const button = event.target.closest("[data-source]");
        if (!button || button.dataset.source === this.#source) return;
        this.#source = button.dataset.source;
        this.renderTabs();
        this.load();
      });

      // Anonymous callback passed to debounce(), inside FeedsPage.bind.
      qs("[data-search]").addEventListener(
        "input",
        debounce((event) => {
          this.#query = event.target.value.trim().toLowerCase();
          this.#page = 1;
          this.render();
        }, 200),
      );

      // Anonymous callback passed to onStep(), inside FeedsPage.bind.
      Table.onStep(qs("[data-pager]"), (step) => {
        this.#page += step;
        this.render();
      });
    }

    /**
     * Paints the source tabs and marks the chosen one.
     * Used by: public/js/pages/feeds.js:38 (this.renderTabs()), public/js/pages/feeds.js:56 (this.renderTabs())
     */
    renderTabs() {
      // Anonymous per-item callback for FEED_SOURCES.map(), inside FeedsPage.renderTabs.
      const tabs = FEED_SOURCES.map((source) => {
        const active = source.key === this.#source;
        return el(
          "button",
          {
            class: `db-sources__btn${active ? " is-active" : ""}`,
            type: "button",
            dataset: { source: source.key },
            attrs: { "aria-pressed": String(active) },
          },
          el("span", { class: "material-icons" }, source.icon),
          t(source.label),
        );
      });
      clearNode(qs("[data-sources]")).append(...tabs);

      this.paintNote();
    }

    /**
     * Where the tab's data comes from, and whether what is on screen is live. A copy that came from the cache
     * says when it was saved, and offers the one action that makes sense: ask the source again.
     * Used by: public/js/pages/feeds.js:91 (this.paintNote()), public/js/pages/feeds.js:146 (this.paintNote()), public/js/pages/feeds.js:184 (this.paintNote())
     */
    paintNote() {
      // Anonymous per-item callback for FEED_SOURCES.find(), inside FeedsPage.paintNote.
      const current = FEED_SOURCES.find(
        (source) => source.key === this.#source,
      );
      const note = qs("[data-source-note]");
      const stale = FeedsClient.shared.staleAt(this.#source);
      note.classList.toggle("is-stale", Boolean(stale));

      if (!stale) {
        note.textContent = t("feeds.noteApi", { api: current?.api ?? "" });
        return;
      }

      note.replaceChildren(
        el(
          "span",
          {},
          t("feeds.staleNote", {
            date: DB.date(new Date(stale).toISOString()),
          }),
        ),
        // Anonymous onClick handler of a button, inside FeedsPage.paintNote.
        el(
          "button",
          {
            class: "db-btn db-btn--ghost db-btn--sm",
            type: "button",
            onClick: () => this.load({ force: true }),
          },
          el("span", { class: "material-icons" }, "refresh"),
          t("feeds.retry"),
        ),
      );
    }

    /**
     * Loads the chosen source, showing a skeleton while it waits and an error block with a retry when it
     * fails.
     * Used by: public/js/pages/feeds.js:41 (this.load()), public/js/pages/feeds.js:57 (this.load()), public/js/pages/feeds.js:114 (this.load()), public/js/pages/feeds.js:141 (this.load())
     */
    async load({ force = false } = {}) {
      const host = this.host;
      host.className = "db-items db-items--grid";
      clearNode(host).append(
        el("div", { class: "db-skeleton db-skeleton--lg" }),
        el("div", { class: "db-skeleton db-skeleton--row" }),
        el("div", { class: "db-skeleton db-skeleton--row" }),
      );

      try {
        this.#items = await FeedsClient.shared.load(this.#source, { force });
        this.#page = 1;
        this.render();
      } catch (error) {
        clearNode(host).append(
          this.stateBlock({
            icon: "cloud_off",
            title: t("common.errorTitle"),
            text: error.userMessage ?? error.message,
            // Anonymous onClick handler of a button, inside FeedsPage.load.
            action: el(
              "button",
              {
                class: "db-btn db-btn--ghost",
                type: "button",
                onClick: () => this.load(),
              },
              el("span", { class: "material-icons" }, "refresh"),
              t("common.retry"),
            ),
          }),
        );
        qs("[data-count]").textContent = "";
        qs("[data-pager]").hidden = true;
        this.paintNote();
      }
    }

    /**
     * Search and paging happen in the browser: the source is already loaded
     * Used by: public/js/pages/feeds.js:166 (this.#visible())
     */
    #visible() {
      if (!this.#query) return this.#items;
      // Anonymous per-item callback for items.filter(), inside FeedsPage.#visible.
      return this.#items.filter((item) =>
        `${item.title} ${item.subtitle} ${item.text}`
          .toLowerCase()
          .includes(this.#query),
      );
    }

    /**
     * Paints one page of items and the pager.
     * Used by: public/js/pages/feeds.js:40 (this.render()), public/js/pages/feeds.js:64 (this.render()), public/js/pages/feeds.js:70 (this.render()), public/js/pages/feeds.js:134 (this.render())
     */
    render() {
      const page = Table.slice(this.#visible(), this.#page, Prefs.pageSize);
      this.#page = page.page;

      ItemView.paint(this.host, page.rows, {
        mode: Prefs.view("feeds"),
        // Anonymous hrefFor handler of an element, inside FeedsPage.render.
        hrefFor: (item) => item.href ?? "",
        empty: this.stateBlock({
          icon: "search_off",
          title: t("feeds.empty"),
          text: t("feeds.emptyHint"),
        }),
      });

      const pager = qs("[data-pager]");
      pager.hidden = page.total === 0;
      qs("[data-count]").textContent = t("feeds.count", { count: page.total });
      Table.paint(pager, page);
      this.paintNote();
    }
  }

  BasePage.boot(FeedsPage);
})();
