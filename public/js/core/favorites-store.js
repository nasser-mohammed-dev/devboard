// ============================================================
// js/core/favorites-store.js — the stars, per account
//
// A star is an entry on the signed-in account:
//   { type: 'feed' | 'entry', source, id, name, note, image, href, addedAt }
//
// `source` is the feed source for a read-only item and the collection for one
// of the owner's own entries, so a feed user and a list entry can carry the
// same id without colliding. Nothing here calls an API: the list is a small
// snapshot, which is why the favorites page works when a source is down.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Auth } = DB;

  /**
   * Whether two favourites point at the same thing: same type, same source and same id.
   * Used by: public/js/core/favorites-store.js:58 (same()), public/js/core/favorites-store.js:80 (same()), public/js/core/favorites-store.js:103 (same())
   */
  const same = (entry, { type, source, id }) =>
    entry.type === type &&
    entry.source === source &&
    String(entry.id) === String(id);

  /** The order the groups are shown in: feeds first, then the owner's own */
  const ORDER = [
    { type: "feed", source: "users" },
    { type: "feed", source: "products" },
    { type: "feed", source: "projects" },
    { type: "feed", source: "tasks" },
    { type: "feed", source: "tech" },
    { type: "feed", source: "events" },
    { type: "entry", source: "lists" },
    { type: "entry", source: "content" },
    { type: "entry", source: "mine" },
  ];

  /**
   * The stars: which feed items and entries the account saved, kept on the account record itself.
   * Used by: public/js/core/favorites-store.js:58 (Favorites.all()), public/js/core/favorites-store.js:66 (Favorites.all()), public/js/core/favorites-store.js:74 (Favorites.has()), public/js/core/favorites-store.js:112 (Favorites.all()), +13 more in docs/CODE-MAP.md
   */
  class Favorites {
    /**
     * Every star of the signed-in account, newest first
     * Used by: public/js/core/favorites-store.js:58 (Favorites.all()), public/js/core/favorites-store.js:66 (Favorites.all()), public/js/core/favorites-store.js:112 (Favorites.all())
     */
    static all() {
      return [...(Auth.instance.current?.favorites ?? [])];
    }

    /**
     * Whether this item is already starred, which decides the star's filled state.
     * Used by: public/js/core/favorites-store.js:74 (Favorites.has()), public/js/core/star.js:43 (Favorites.has())
     */
    static has(target) {
      // Anonymous per-item callback for Favorites.some(), inside Favorites.has.
      return Favorites.all().some((entry) => same(entry, target));
    }

    /**
     * How many items are starred, for the dashboard tile.
     * Used by: public/js/pages/dashboard.js:49 (Favorites.count), public/js/pages/favorites.js:142 (Favorites.count)
     */
    static get count() {
      return Favorites.all().length;
    }

    /**
     * Adds or removes one entry; returns true when it is now starred
     * Used by: public/js/core/star.js:80 (Favorites.toggle())
     */
    static toggle(entry) {
      const on = Favorites.has(entry);
      // Anonymous callback passed to commit(), inside Favorites.toggle.
      Auth.instance.commit((account) => {
        const list = account.favorites ?? [];
        account.favorites = on
          ? // Anonymous per-item callback for list.filter(), inside Favorites.toggle.
            list.filter((item) => !same(item, entry))
          : [
              {
                type: entry.type,
                source: entry.source,
                id: String(entry.id),
                name: entry.name,
                note: entry.note ?? "",
                image: entry.image ?? "",
                href: entry.href ?? "",
                addedAt: new Date().toISOString(),
              },
              ...list,
            ];
      });
      return !on;
    }

    /**
     * Removes one favourite without toggling, used by the remove button on the favourites page.
     * Used by: public/js/pages/favorites.js:44 (Favorites.remove()), public/js/pages/my-feeds.js:110 (Favorites.remove()), public/js/views/entry-detail.js:105 (Favorites.remove()), public/js/views/entry-page.js:144 (Favorites.remove())
     */
    static remove(target) {
      // Anonymous callback passed to commit(), inside Favorites.remove.
      Auth.instance.commit((account) => {
        // Anonymous per-item callback for the list.filter(), inside Favorites.remove.
        account.favorites = (account.favorites ?? []).filter(
          (item) => !same(item, target),
        );
      });
    }

    /**
     * The stars grouped in a fixed order, empty groups left out
     * Used by: public/js/pages/favorites.js:127 (Favorites.groups())
     */
    static groups() {
      const all = Favorites.all();
      return (
        ORDER
          // Anonymous per-item callback for the list.map(), inside Favorites.groups.
          .map(({ type, source }) => ({
            type,
            source,
            // Anonymous per-item callback for all.filter(), inside Favorites.groups.
            entries: all.filter(
              (entry) => entry.type === type && entry.source === source,
            ),
          }))
          // Anonymous per-item callback for the list.filter(), inside Favorites.groups.
          .filter((group) => group.entries.length > 0)
      );
    }
  }

  Object.assign(DB, { Favorites, FAVORITE_ORDER: ORDER });
})();
