// ============================================================
// js/pages/dashboard.js — one medium box, four beside and below it, two lists
//
// The feed counts come from the six sources (four API reads and the bundled
// seed); everything else is counted from the local stores. Nothing is a hero
// card: the primary box is the same height as two of the small ones, so the
// page reads as a board rather than one big number.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const {
    BasePage,
    Entries,
    FEED_SOURCES,
    Favorites,
    FeedsClient,
    Team,
    clearNode,
    date,
    el,
    number,
    percent,
    t,
  } = DB;

  /**
   * The home page: the counts of the six feeds plus the owner's own entries, the favourites and the team, and
   * the newest entries.
   * Used by: public/js/pages/dashboard.js:132 (DashboardPage (passed as a value))
   */
  class DashboardPage extends BasePage {
    /**
     * Reads every count once, in parallel, then paints the page.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    async mount() {
      this.counts = await FeedsClient.shared.counts();
      this.render();
    }

    /**
     * Paints the stat tiles, the recent entries and the shortcut cards.
     * Used by: public/js/pages/dashboard.js:30 (this.render())
     */
    render() {
      const counts = this.counts;
      // Anonymous per-item callback for Object.reduce(), inside DashboardPage.render.
      const total = Object.values(counts).reduce(
        (sum, value) => sum + (value ?? 0),
        0,
      );
      // Anonymous per-item callback for Math.map(), inside DashboardPage.render.
      const max = Math.max(
        1,
        ...Object.values(counts).map((value) => value ?? 0),
      );

      const lists = Entries.count("lists");
      const content = Entries.count("content");
      const mine = Entries.count("mine");
      const active = Team.active().length;
      const suspended = Team.suspended().length;
      const stars = Favorites.count;

      // Anonymous per-item callback for FEED_SOURCES.map(), inside DashboardPage.render.
      const bars = FEED_SOURCES.map((source) => {
        const count = counts[source.key];
        return el(
          "li",
          { class: "db-primary__bar" },
          el("span", {}, t(source.label)),
          el(
            "span",
            { class: "db-primary__track" },
            el("span", {
              class: "db-primary__fill",
              style: `width:${percent(count ?? 0, max)}%`,
            }),
          ),
          el(
            "span",
            {},
            count === null || count === undefined ? "—" : number(count),
          ),
        );
      });

      /**
       * One dashboard tile: icon, label, the big number and a line of context, linked when it has an href.
       * Used by: public/js/pages/dashboard.js:115 (stat()), public/js/pages/dashboard.js:116 (stat()), public/js/pages/dashboard.js:117 (stat()), public/js/pages/dashboard.js:118 (stat())
       */
      const stat = (icon, label, value, sub) =>
        el(
          "article",
          { class: "db-card db-stat db-dash__stat" },
          el("span", { class: "db-stat__icon material-icons" }, icon),
          el(
            "div",
            {},
            el("p", { class: "db-stat__label" }, label),
            el("p", { class: "db-stat__value" }, value),
            el("p", { class: "db-stat__sub" }, sub),
          ),
        );

      /**
       * The page an entry row links to, from its collection and id.
       * Used by: public/js/pages/dashboard.js:89 (hrefOf())
       */
      const hrefOf = (entry) => {
        if (entry.collection === "content")
          return `content-item.html?id=${encodeURIComponent(entry.id)}`;
        if (entry.collection === "mine") return "my-feeds.html";
        return `list-item.html?id=${encodeURIComponent(entry.id)}`;
      };

      const recent = Entries.recent(5);
      const recentRows =
        recent.length === 0
          ? el("p", { class: "db-card__hint" }, t("dashboard.noEntries"))
          : // Anonymous per-item callback for ...recent.map(), inside hrefOf.
            el(
              "ul",
              { class: "db-list" },
              ...recent.map((entry) =>
                el(
                  "li",
                  { class: "db-list__row" },
                  el("span", { class: "db-dot" }),
                  el(
                    "span",
                    { class: "db-list__text" },
                    el(
                      "a",
                      { class: "db-link", href: hrefOf(entry) },
                      entry.title,
                    ),
                    el(
                      "span",
                      { class: "db-list__note" },
                      t(`${entry.collection}.kind.${entry.category}`),
                    ),
                  ),
                  el("span", { class: "db-list__meta" }, date(entry.updatedAt)),
                ),
              ),
            );

      // Anonymous per-item callback for ...FEED_SOURCES.map(), inside hrefOf.
      const sources = el(
        "ul",
        { class: "db-list" },
        ...FEED_SOURCES.map((source) =>
          el(
            "li",
            { class: "db-list__row" },
            el("span", { class: "material-icons" }, source.icon),
            el(
              "span",
              { class: "db-list__text" },
              el(
                "a",
                { class: "db-link", href: `feeds.html?source=${source.key}` },
                t(source.label),
              ),
              el("span", { class: "db-list__note" }, source.api),
            ),
            el(
              "span",
              { class: "db-list__meta" },
              counts[source.key] === null
                ? t("dashboard.sourceDown")
                : number(counts[source.key] ?? 0),
            ),
          ),
        ),
      );

      clearNode(this.root).append(
        el(
          "div",
          { class: "db-page__head" },
          el("h1", { class: "db-page__title" }, t("dashboard.title")),
          el("p", { class: "db-page__subtitle" }, t("dashboard.subtitle")),
        ),
        el(
          "section",
          { class: "db-dash" },
          el(
            "article",
            { class: "db-card db-dash__primary" },
            el("p", { class: "db-primary__label" }, t("dashboard.feedTotal")),
            el("p", { class: "db-primary__value" }, number(total)),
            el("p", { class: "db-primary__sub" }, t("dashboard.feedHint")),
            el("ul", { class: "db-primary__bars" }, ...bars),
            el(
              "p",
              { class: "db-primary__sub" },
              el(
                "a",
                { class: "db-link", href: "favorites.html" },
                t("dashboard.favoritesCount", { count: number(stars) }),
              ),
            ),
          ),
          stat(
            "view_quilt",
            t("dashboard.lists"),
            number(lists),
            t("dashboard.listsHint"),
          ),
          stat(
            "article",
            t("dashboard.content"),
            number(content),
            t("dashboard.contentHint"),
          ),
          stat(
            "edit_note",
            t("dashboard.mine"),
            number(mine),
            t("dashboard.mineHint"),
          ),
          stat(
            "groups",
            t("dashboard.team"),
            number(active),
            t("dashboard.teamHint", { count: suspended }),
          ),
          el(
            "section",
            { class: "db-card db-dash__wide" },
            el(
              "header",
              { class: "db-card__head" },
              el("h2", { class: "db-card__title" }, t("dashboard.recent")),
              el(
                "a",
                {
                  class: "db-btn db-btn--ghost db-btn--sm",
                  href: "lists.html",
                },
                t("dashboard.openLists"),
              ),
            ),
            recentRows,
          ),
          el(
            "section",
            { class: "db-card db-dash__side" },
            el("h2", { class: "db-card__title" }, t("dashboard.sources")),
            sources,
          ),
        ),
        el("p", { class: "db-note" }, t("dashboard.note")),
      );
    }
  }

  BasePage.boot(DashboardPage);
})();
