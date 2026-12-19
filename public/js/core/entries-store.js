// ============================================================
// js/core/entries-store.js — everything the owner creates for Lists, Content
// and their own feed, in one store per account
//
// One collection per surface ('lists', 'content', 'mine'), one key per account
// (devboard:entries:<accountId>), and one shape for all three:
//
//   { id, category, title, bio, description, price, images[], extra1, extra2,
//     createdAt, updatedAt }
//
// The three surfaces differ only in the kinds they offer and in which fields
// the form shows, so one store serves all of them and the form reads the kinds
// from here instead of carrying its own copy.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Auth } = DB;

  const COLLECTIONS = ["lists", "content", "mine"];
  const KINDS = {
    lists: ["product", "service", "project", "ad", "freelance", "digital"],
    content: [
      "post",
      "article",
      "job",
      "announcement",
      "opportunity",
      "event",
      "news",
    ],
    mine: ["note", "link", "update", "idea"],
  };
  const MAX_IMAGES = 3;
  /**
   * The localStorage key an account's entries are stored under.
   * Used by: public/js/core/entries-store.js:162 (KEY()), public/js/core/entries-store.js:204 (KEY()), public/js/core/team-store.js:144 (KEY()), public/js/core/team-store.js:172 (KEY())
   */
  const KEY = (accountId) => `devboard:entries:${accountId}`;

  /**
   * The current time as an ISO string, used as the created/updated stamp of a new entry.
   * Used by: public/js/core/entries-store.js:119 (stamp()), public/js/core/entries-store.js:120 (stamp()), public/js/core/team-store.js:95 (stamp()), public/js/core/team-store.js:101 (stamp()), +4 more in docs/CODE-MAP.md
   */
  const stamp = () => new Date().toISOString();
  /**
   * A new entry id.
   * Used by: public/js/core/entries-store.js:120 (newId()), public/js/core/auth.js:175 (newId()), public/js/core/team-store.js:101 (newId())
   */
  const newId = () =>
    `en_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  /**
   * The owner's own entries in Lists and Content and My Feeds, stored per account in localStorage, seeded
   * with demo rows on first use.
   * Used by: public/js/core/entries-store.js:81 (Entries.#read()), public/js/core/entries-store.js:88 (Entries.#read()), public/js/core/entries-store.js:96 (Entries.#read()), public/js/core/entries-store.js:104 (Entries.#read()), +31 more in docs/CODE-MAP.md
   */
  class Entries {
    /**
     * The collection names: lists, content and mine.
     * Used by: not called anywhere in this project
     */
    static get collections() {
      return COLLECTIONS;
    }

    /**
     * The categories offered for one collection, which fill the category filter and the create form.
     * Used by: public/js/views/entry-form.js:45 (Entries.kinds()), public/js/views/entry-page.js:100 (Entries.kinds())
     */
    static kinds(collection) {
      return KINDS[collection] ?? [];
    }

    /**
     * How many pictures an entry may carry, which the form and the picker both enforce.
     * Used by: public/js/views/entry-form.js:69 (Entries.maxImages)
     */
    static get maxImages() {
      return MAX_IMAGES;
    }

    /**
     * Newest first, which is the order every list on the pages uses
     * Used by: public/js/core/entries-store.js:146 (Entries.all()), public/js/pages/my-feeds.js:126 (Entries.all()), public/js/views/entry-page.js:159 (Entries.all())
     */
    static all(collection) {
      return (
        [...(Entries.#read()[collection] ?? [])]
          // Anonymous per-item callback for the list.sort(), inside Entries.all.
          .sort((a, b) =>
            String(b.updatedAt).localeCompare(String(a.updatedAt)),
          )
      );
    }

    static get(collection, id) {
      // Anonymous per-item callback for the list.find(), inside Entries.all.
      return (
        (Entries.#read()[collection] ?? []).find((entry) => entry.id === id) ??
        null
      );
    }

    /**
     * How many entries one collection holds, for the dashboard tiles.
     * Used by: public/js/pages/dashboard.js:44 (Entries.count()), public/js/pages/dashboard.js:45 (Entries.count()), public/js/pages/dashboard.js:46 (Entries.count())
     */
    static count(collection) {
      return (Entries.#read()[collection] ?? []).length;
    }

    /**
     * Creates when `id` is empty, updates when it is not
     * Used by: public/js/views/entry-form.js:117 (Entries.save())
     */
    static save(collection, fields, id = "") {
      const data = Entries.#read();
      const list = data[collection] ?? [];
      const clean = {
        category: String(fields.category ?? ""),
        title: String(fields.title ?? "").trim(),
        bio: String(fields.bio ?? "").trim(),
        description: String(fields.description ?? "").trim(),
        price: String(fields.price ?? "").trim(),
        extra1: String(fields.extra1 ?? "").trim(),
        extra2: String(fields.extra2 ?? "").trim(),
        images: (fields.images ?? []).filter(Boolean).slice(0, MAX_IMAGES),
      };

      // Anonymous per-item callback for list.find(), inside Entries.save.
      const found = list.find((entry) => entry.id === id);
      if (found) Object.assign(found, clean, { updatedAt: stamp() });
      else
        list.unshift({
          id: newId(),
          ...clean,
          createdAt: stamp(),
          updatedAt: stamp(),
        });

      data[collection] = list;
      Entries.#write(data);
      return found ?? list[0];
    }

    /**
     * Deletes one entry and writes the list back.
     * Used by: public/js/pages/my-feeds.js:109 (Entries.remove()), public/js/views/entry-detail.js:104 (Entries.remove()), public/js/views/entry-page.js:143 (Entries.remove())
     */
    static remove(collection, id) {
      const data = Entries.#read();
      // Anonymous per-item callback for the list.filter(), inside Entries.remove.
      data[collection] = (data[collection] ?? []).filter(
        (entry) => entry.id !== id,
      );
      Entries.#write(data);
    }

    /**
     * The newest entries of the three surfaces, for the dashboard
     * Used by: public/js/pages/dashboard.js:82 (Entries.recent())
     */
    static recent(limit = 4) {
      // Anonymous per-item callback for COLLECTIONS.flatMap(), inside Entries.recent.
      const rows = COLLECTIONS.flatMap((collection) =>
        // Anonymous per-item callback for Entries.map(), inside Entries.recent.
        Entries.all(collection).map((entry) => ({ ...entry, collection })),
      );
      // Anonymous per-item callback for rows.sort(), inside Entries.recent.
      return rows
        .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
        .slice(0, limit);
    }

    /**
     * The stored payload of the signed-in account. The first read of an account writes the samples from
     * core/demo-data.js and sets `seeded`, so an entry the owner deletes is never put back.
     * Used by: public/js/core/entries-store.js:81 (Entries.#read()), public/js/core/entries-store.js:88 (Entries.#read()), public/js/core/entries-store.js:96 (Entries.#read()), public/js/core/entries-store.js:104 (Entries.#read()), +1 more in docs/CODE-MAP.md
     */
    static #read() {
      const account = Auth.instance.current;
      if (!account) return { lists: [], content: [], mine: [] };

      let data = null;
      try {
        data = JSON.parse(localStorage.getItem(KEY(account.id)) || "null");
      } catch {
        data = null;
      }

      if (!data || data.seeded !== true) {
        data = { seeded: true, ...Entries.#samples() };
        Entries.#write(data);
      }
      return { lists: [], content: [], mine: [], ...data };
    }

    /**
     * The samples, each with the id and the stamps a stored entry needs
     * Used by: public/js/core/entries-store.js:168 (Entries.#samples())
     */
    static #samples() {
      /**
       * An ISO stamp a few minutes in the past, so the seeded demo entries look recently updated.
       * Used by: public/js/core/entries-store.js:190 (stampAt()), public/js/core/entries-store.js:191 (stampAt())
       */
      const stampAt = (index) =>
        new Date(Date.now() - index * 60000).toISOString();
      // Anonymous per-item callback for Object.map(), inside stampAt.
      return Object.fromEntries(
        Object.entries(structuredClone(DB.Demo.entries)).map(
          ([collection, rows]) => [
            collection,
            // Anonymous per-item callback for rows.map(), inside stampAt.
            rows.map((row, index) => ({
              id: `en_seed_${collection}_${index + 1}`,
              createdAt: stampAt(index + 1),
              updatedAt: stampAt(index + 1),
              ...row,
            })),
          ],
        ),
      );
    }

    /**
     * Writes this account's entries back to localStorage.
     * Used by: public/js/core/entries-store.js:123 (Entries.#write()), public/js/core/entries-store.js:135 (Entries.#write()), public/js/core/entries-store.js:169 (Entries.#write())
     */
    static #write(data) {
      const account = Auth.instance.current;
      if (!account) return;
      localStorage.setItem(KEY(account.id), JSON.stringify(data));
    }
  }

  Object.assign(DB, { Entries });
})();
