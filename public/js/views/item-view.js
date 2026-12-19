// ============================================================
// js/views/item-view.js — one renderer for feed items and for entries
//
// A read-only feed item and an entry the owner made look the same on purpose:
// a picture, a title, one line of context, the description, the tags, a price
// when there is one, and a star. The three view modes only change the frame,
// which is why the switch is one class on the container.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { FEED_SOURCES, Star, Table, currency, date, el, t } = DB;

  // Anonymous per-item callback for Object.map(), inside the module body.
  const ICON = Object.fromEntries(
    FEED_SOURCES.map((source) => [source.key, source.icon]),
  );
  // Anonymous per-item callback for Object.map(), inside the module body.
  const LABEL = Object.fromEntries(
    FEED_SOURCES.map((source) => [source.key, source.label]),
  );

  /**
   * One renderer for a feed item and for an entry: the same card, whichever way the item arrived.
   * Used by: public/js/views/item-view.js:67 (ItemView.node()), public/js/views/item-view.js:78 (ItemView.picture()), public/js/views/item-view.js:84 (ItemView.icon()), public/js/views/item-view.js:90 (ItemView.label()), +9 more in docs/CODE-MAP.md
   */
  class ItemView {
    /**
     * "Product" for a list entry, "Users" for a feed item
     * Used by: public/js/views/item-view.js:90 (ItemView.label())
     */
    static label(item) {
      if (item.collection) return t(`${item.collection}.kind.${item.category}`);
      return t(LABEL[item.source] ?? "app.name");
    }

    /**
     * The picture an item shows: a feed item carries one, an entry carries up to three and the first is its
     * cover. Reading only `image` left every entry without a picture on the lists, the stars and the
     * favorites page.
     * Used by: public/js/views/item-view.js:78 (ItemView.picture())
     */
    static picture(item) {
      return item.image ?? item.images?.[0] ?? "";
    }

    /**
     * The placeholder icon for an item with no picture, chosen from its collection or its feed.
     * Used by: public/js/views/item-view.js:84 (ItemView.icon()), public/js/views/entry-detail.js:123 (ItemView.icon())
     */
    static icon(item) {
      if (item.collection === "lists") return "view_quilt";
      if (item.collection === "content") return "article";
      if (item.collection === "mine") return "edit_note";
      return ICON[item.source] ?? "label";
    }

    /**
     * Paints a whole collection into one host
     * Used by: public/js/pages/feeds.js:169 (ItemView.paint()), public/js/pages/my-feeds.js:135 (ItemView.paint()), public/js/views/entry-page.js:177 (ItemView.paint())
     */
    static paint(
      host,
      items,
      { mode = "grid", hrefFor = () => "", actions = null, empty = null } = {},
    ) {
      host.className = `db-items db-items--${mode}`;
      if (!items.length) {
        host.replaceChildren(
          empty ?? Table.state({ icon: "inbox", title: t("entries.empty") }),
        );
        return;
      }
      // Anonymous per-item callback for host.map(), inside ItemView.paint.
      host.replaceChildren(
        ...items.map((item) =>
          ItemView.node(item, {
            href: hrefFor(item),
            actions: actions ? actions(item) : null,
          }),
        ),
      );
    }

    /**
     * One item, as a card or as a row: the mode is on the container
     * Used by: public/js/views/item-view.js:67 (ItemView.node())
     */
    static node(item, { href = "", actions = null } = {}) {
      const picture = ItemView.picture(item);
      const media = el(
        href ? "a" : "div",
        {
          class: "db-item__media",
          href: href || undefined,
        },
        picture
          ? el("img", {
              class: "db-item__img",
              src: picture,
              alt: "",
              loading: "lazy",
            })
          : el(
              "span",
              { class: "db-item__icon material-icons" },
              ItemView.icon(item),
            ),
      );

      const title = href
        ? el("a", { class: "db-item__link", href }, item.title)
        : item.title;

      const meta = [ItemView.label(item), item.date ? date(item.date) : ""]
        .filter(Boolean)
        .join(" · ");
      const tags = (item.tags ?? []).filter(Boolean).slice(0, 3);

      return el(
        "article",
        { class: "db-item", dataset: { item: String(item.id) } },
        media,
        el(
          "div",
          { class: "db-item__body" },
          el(
            "div",
            { class: "db-item__head" },
            el("h3", { class: "db-item__title" }, title),
            Star.button({ ...item, href }),
          ),
          el("p", { class: "db-item__meta" }, meta),
          item.text || item.description
            ? el("p", { class: "db-item__text" }, item.text || item.description)
            : null,
          tags.length > 0
            ? el(
                "ul",
                { class: "db-item__tags" },
                // Anonymous per-item callback for ...tags.map(), inside ItemView.node.
                ...tags.map((tag) => el("li", { class: "db-badge" }, tag)),
              )
            : null,
          el(
            "div",
            { class: "db-item__foot" },
            typeof item.price === "number" && item.price > 0
              ? el("span", { class: "db-item__price" }, currency(item.price))
              : el("span", { class: "db-item__meta" }, ""),
            actions
              ? el("div", { class: "db-item__actions" }, ...actions)
              : null,
          ),
        ),
      );
    }
  }

  Object.assign(DB, { ItemView });
})();
