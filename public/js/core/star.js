// ============================================================
// js/core/star.js — the star on every item, in one place
//
// The star appears on feed items, on the owner's own entries and on the detail
// pages. It is one component and one delegated listener, so a star always
// means the same thing: add or remove this item from the account's favorites.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Favorites, Toast, el, t } = DB;

  /**
   * The star on every card, row and detail page: one component, one delegated listener, one meaning.
   * Used by: public/js/core/star.js:42 (Star.target()), public/js/core/star.js:100 (Star (from DB)), public/js/pages/feeds.js:49 (Star.bind()), public/js/pages/my-feeds.js:42 (Star.bind()), +9 more in docs/CODE-MAP.md
   */
  class Star {
    /**
     * The favorites entry an item maps to
     * Used by: public/js/core/star.js:42 (Star.target())
     */
    static target(item) {
      return {
        type: item.type ?? (item.collection ? "entry" : "feed"),
        source: item.collection ?? item.source,
        id: String(item.id),
        name: item.name ?? item.title ?? "",
        note: item.note ?? item.subtitle ?? "",
        // A feed item has one picture, an entry has up to three: the first is the cover
        image: item.image ?? item.images?.[0] ?? "",
        href: item.href ?? "",
      };
    }

    /**
     * A star that already shows the state of its item
     * Used by: public/js/views/entry-detail.js:174 (Star.button()), public/js/views/item-view.js:98 (Star.button())
     */
    static button(item, { small = false } = {}) {
      const target = Star.target(item);
      const on = Favorites.has(target);
      const node = el(
        "button",
        {
          class: `db-item__star${on ? " is-on" : ""}`,
          type: "button",
          dataset: {
            star: "",
            starType: target.type,
            starSource: target.source,
            starId: target.id,
            starName: target.name,
            starNote: target.note,
            starImage: target.image,
            starHref: target.href,
          },
          attrs: {
            "aria-pressed": String(on),
            "aria-label": t(on ? "common.unstar" : "common.star"),
            title: t(on ? "common.unstar" : "common.star"),
          },
        },
        el("span", { class: "material-icons" }, on ? "star" : "star_border"),
      );
      if (small) node.classList.add("db-item__star--sm");
      return node;
    }

    /**
     * One listener per page root: every star inside it works, however often it is rebuilt
     * Used by: public/js/pages/feeds.js:49 (Star.bind()), public/js/pages/my-feeds.js:42 (Star.bind()), public/js/views/entry-detail.js:61 (Star.bind()), public/js/views/entry-page.js:56 (Star.bind())
     */
    static bind(root) {
      // Anonymous click listener on root, inside Star.bind.
      root.addEventListener("click", (event) => {
        const button = event.target.closest("[data-star]");
        if (!button) return;
        if (!DB.Auth.instance.isSignedIn) {
          Toast.error(t("common.signInToStar"));
          return;
        }
        const on = Favorites.toggle({
          type: button.dataset.starType,
          source: button.dataset.starSource,
          id: button.dataset.starId,
          name: button.dataset.starName,
          note: button.dataset.starNote,
          image: button.dataset.starImage,
          href: button.dataset.starHref,
        });
        button.classList.toggle("is-on", on);
        button.setAttribute("aria-pressed", String(on));
        button.setAttribute(
          "aria-label",
          t(on ? "common.unstar" : "common.star"),
        );
        button.title = t(on ? "common.unstar" : "common.star");
        const icon = button.querySelector(".material-icons");
        if (icon) icon.textContent = on ? "star" : "star_border";
        Toast.success(t(on ? "toast.starred" : "toast.unstarred"));
      });
    }
  }

  Object.assign(DB, { Star });
})();
