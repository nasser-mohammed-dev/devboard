// ============================================================
// js/core/pictures.js — the profile pictures, five at most
//
// A picture is an entry on the account: { id, dataUrl, bytes, caption,
// primary }. The first one added becomes the main one; removing the main one
// promotes the next, so the header always has an avatar when there is a
// picture at all. Every write goes through Auth.commit().
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Auth, AuthError, el, initials } = DB;

  const MAX_PICTURES = 5;

  /**
   * The profile pictures on the account: add, remove, set the main one, and the avatar node the header uses.
   * Used by: public/js/core/pictures.js:44 (Pictures.list()), public/js/core/pictures.js:52 (Pictures.list()), public/js/core/pictures.js:110 (Pictures.primary()), public/js/core/pictures.js:121 (Pictures (from DB)), +10 more in docs/CODE-MAP.md
   */
  class Pictures {
    /**
     * How many profile pictures the account may hold.
     * Used by: public/js/pages/profile.js:98 (Pictures.max), public/js/pages/profile.js:190 (Pictures.max), public/js/pages/profile.js:192 (Pictures.max)
     */
    static get max() {
      return MAX_PICTURES;
    }

    /**
     * Every picture on the signed-in account.
     * Used by: public/js/core/pictures.js:44 (Pictures.list()), public/js/core/pictures.js:52 (Pictures.list()), public/js/pages/profile.js:162 (Pictures.list())
     */
    static list() {
      return [...(Auth.instance.current?.images ?? [])];
    }

    /**
     * How many pictures the account holds.
     * Used by: public/js/core/pictures.js:62 (Pictures.count), public/js/core/pictures.js:68 (Pictures.count), public/js/pages/profile.js:98 (Pictures.count)
     */
    static get count() {
      return Pictures.list().length;
    }

    /**
     * The picture marked main, or the first one when none is marked.
     * Used by: public/js/core/pictures.js:110 (Pictures.primary())
     */
    static primary() {
      const list = Pictures.list();
      // Anonymous per-item callback for list.find(), inside Pictures.primary.
      return list.find((image) => image.primary) ?? list[0] ?? null;
    }

    /**
     * Adds a picture, refusing past the limit, and makes the first one main automatically.
     * Used by: public/js/pages/profile.js:109 (Pictures.add())
     */
    static add({ dataUrl, bytes = 0, caption = "" }) {
      if (Pictures.count >= MAX_PICTURES) throw new AuthError("imageLimit");
      const entry = {
        id: `img_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        dataUrl,
        bytes,
        caption: String(caption).trim(),
        primary: Pictures.count === 0,
        addedAt: new Date().toISOString(),
      };
      // Anonymous callback passed to commit(), inside Pictures.add.
      Auth.instance.commit((account) => {
        account.images = [...(account.images ?? []), entry];
      });
      return entry;
    }

    /**
     * Marks one picture as the main one and clears the mark on the others.
     * Used by: public/js/pages/profile.js:59 (Pictures.setPrimary())
     */
    static setPrimary(id) {
      // Anonymous callback passed to commit(), inside Pictures.setPrimary.
      Auth.instance.commit((account) => {
        // Anonymous per-item callback for the list.map(), inside Pictures.setPrimary.
        account.images = (account.images ?? []).map((image) => ({
          ...image,
          primary: image.id === id,
        }));
      });
    }

    /**
     * Deletes one picture and promotes another to main when the deleted one was main.
     * Used by: public/js/pages/profile.js:65 (Pictures.remove())
     */
    static remove(id) {
      // Anonymous callback passed to commit(), inside Pictures.remove.
      Auth.instance.commit((account) => {
        // Anonymous per-item callback for the list.filter(), inside Pictures.remove.
        const kept = (account.images ?? []).filter((image) => image.id !== id);
        // Anonymous per-item callback for kept.some(), inside Pictures.remove.
        if (kept.length > 0 && !kept.some((image) => image.primary))
          kept[0].primary = true;
        account.images = kept;
      });
    }

    /**
     * The avatar of the header and the sidebar: a picture, or the initials
     * Used by: public/js/core/account-menu.js:46 (Pictures.avatarNode()), public/js/core/account-menu.js:54 (Pictures.avatarNode()), public/js/pages/profile.js:201 (Pictures.avatarNode()), public/js/pages/profile.js:277 (Pictures.avatarNode())
     */
    static avatarNode(size = 36) {
      const image = Pictures.primary();
      if (image) {
        return el("img", {
          class: "db-avatar__img",
          src: image.dataUrl,
          alt: "",
          width: size,
          height: size,
          loading: "lazy",
        });
      }
      return el(
        "span",
        { class: "db-avatar__initials", attrs: { "aria-hidden": "true" } },
        initials(Auth.instance.current?.name ?? "?"),
      );
    }
  }

  Object.assign(DB, { MAX_PICTURES, Pictures });
})();
