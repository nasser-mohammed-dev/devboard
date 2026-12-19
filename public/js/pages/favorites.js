// ============================================================
// js/pages/favorites.js — everything starred, across both surfaces
//
// One list on the account, two kinds of star: a read-only feed item and an
// entry the owner made. The page groups them by source, and removing a star
// here removes it everywhere, because there is only one list.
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
    Toast,
    clearNode,
    date,
    el,
    t,
  } = DB;

  // Anonymous per-item callback for Object.map(), inside the module body.
  const FEED_LABEL = Object.fromEntries(
    FEED_SOURCES.map((source) => [source.key, source.label]),
  );
  // Anonymous per-item callback for Object.map(), inside the module body.
  const FEED_ICON = Object.fromEntries(
    FEED_SOURCES.map((source) => [source.key, source.icon]),
  );

  /**
   * The favourites page: the starred items grouped by where they came from.
   * Used by: public/js/pages/favorites.js:149 (FavoritesPage (passed as a value))
   */
  class FavoritesPage extends BasePage {
    /**
     * Paints the page.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    mount() {
      this.render();
    }

    /**
     * The remove button on every row, through one delegated listener.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      // Anonymous click listener on this.root, inside FavoritesPage.bind.
      this.root.addEventListener("click", (event) => {
        const button = event.target.closest("[data-remove]");
        if (!button) return;
        Favorites.remove({
          type: button.dataset.removeType,
          source: button.dataset.removeSource,
          id: button.dataset.remove,
        });
        Toast.success(t("toast.unstarred"));
        this.render();
      });
    }

    /**
     * The heading of one group: the feed's name, or the collection's name for an entry.
     * Used by: not called anywhere in this project
     */
    #title(group) {
      if (group.type === "feed") {
        return `${t("favorites.feeds")} · ${t(FEED_LABEL[group.source] ?? "app.name")}`;
      }
      return `${t("favorites.mine")} · ${t(`${group.source}.title`)}`;
    }

    /**
     * The icon of one group.
     * Used by: public/js/pages/favorites.js:94 (this.#icon()), public/js/pages/favorites.js:116 (this.#icon())
     */
    #icon(group) {
      return group.type === "feed"
        ? (FEED_ICON[group.source] ?? "label")
        : "edit_note";
    }

    /**
     * The picture of a starred row. A feed item stored its one picture with the star; an entry stores its
     * pictures in the entries store, so a star added before the entry's cover was kept still shows the right
     * picture.
     * Used by: public/js/pages/favorites.js:90 (this.#picture())
     */
    #picture(group, entry) {
      if (entry.image) return entry.image;
      if (group.type !== "entry") return "";
      return Entries.get(group.source, entry.id)?.images?.[0] ?? "";
    }

    /**
     * One favourite row: picture, title, note and the remove button.
     * Used by: public/js/pages/favorites.js:119 (this.#row())
     */
    #row(group, entry) {
      const picture = this.#picture(group, entry);
      return el(
        "li",
        { class: "db-list__row" },
        picture
          ? el("img", {
              class: "db-favorites__img",
              src: picture,
              alt: "",
              loading: "lazy",
            })
          : el("span", { class: "material-icons" }, this.#icon(group)),
        el(
          "span",
          { class: "db-list__text" },
          entry.href
            ? el(
                "a",
                { class: "db-favorites__link", href: entry.href },
                entry.name,
              )
            : el("span", { class: "db-favorites__link" }, entry.name),
          entry.note
            ? el("span", { class: "db-list__note" }, entry.note)
            : null,
        ),
        el(
          "span",
          { class: "db-list__meta" },
          t("favorites.added", { date: date(entry.addedAt) }),
        ),
        el(
          "button",
          {
            class: "db-btn db-btn--ghost db-btn--icon",
            type: "button",
            dataset: {
              remove: entry.id,
              removeType: entry.type,
              removeSource: entry.source,
            },
            attrs: {
              "aria-label": t("favorites.remove"),
              title: t("favorites.remove"),
            },
          },
          el("span", { class: "material-icons" }, "star"),
        ),
      );
    }

    /**
     * One group card holding its rows.
     * Used by: public/js/pages/favorites.js:136 (this.#group())
     */
    #group(group) {
      return el(
        "section",
        { class: "db-card" },
        el(
          "h2",
          { class: "db-favorites__group-title" },
          el("span", { class: "material-icons" }, this.#icon(group)),
          `${this.#title(group)} · ${group.entries.length}`,
        ),
        // Anonymous per-item callback for ...group.entries.map(), inside FavoritesPage.#group.
        el(
          "ul",
          { class: "db-list" },
          ...group.entries.map((entry) => this.#row(group, entry)),
        ),
      );
    }

    /**
     * Paints every group, or the empty state when nothing is starred.
     * Used by: public/js/pages/favorites.js:32 (this.render()), public/js/pages/favorites.js:50 (this.render())
     */
    render() {
      const groups = Favorites.groups();
      const body =
        groups.length === 0
          ? this.stateBlock({
              icon: "star_border",
              title: t("favorites.empty"),
              text: t("favorites.emptyHint"),
              action: el(
                "a",
                { class: "db-btn db-btn--ghost", href: "feeds.html" },
                t("favorites.openFeeds"),
              ),
            })
          : // Anonymous per-item callback for ...groups.map(), inside FavoritesPage.render.
            el(
              "div",
              { class: "db-favorites" },
              ...groups.map((group) => this.#group(group)),
            );

      clearNode(this.root).append(
        el(
          "div",
          { class: "db-page__head" },
          el("h1", { class: "db-page__title" }, t("favorites.title")),
          el("p", { class: "db-page__subtitle" }, t("favorites.subtitle")),
        ),
        el(
          "p",
          { class: "db-toolbar__count" },
          t("favorites.count", { count: Favorites.count }),
        ),
        body,
        el("p", { class: "db-note" }, t("favorites.note")),
      );
    }
  }

  BasePage.boot(FavoritesPage);
})();
