// ============================================================
// js/core/rating.js — a rating out of five, as five icons
//
// One small component used by the product card and the product page, so the
// half-star rule lives in one place instead of being repeated in two pages.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { el, t } = DB;

  const MAX = 5;

  /**
   * Five icons for a value out of five, with the number beside them
   * Used by: public/js/core/star.js:63 (node (passed as a value)), public/js/core/star.js:64 (node (passed as a value)), public/js/core/utils.js:31 (node (passed as a value)), public/js/core/utils.js:32 (node (passed as a value)), +14 more in docs/CODE-MAP.md
   */
  function node(rating, { showValue = true } = {}) {
    const value = Number(rating) || 0;
    const full = Math.floor(value);
    const half = value - full >= 0.5;

    // Anonymous callback inside node.
    const icons = Array.from({ length: MAX }, (_, index) => {
      const name =
        index < full
          ? "star"
          : index === full && half
            ? "star_half"
            : "star_border";
      return el(
        "span",
        { class: "material-icons", attrs: { "aria-hidden": "true" } },
        name,
      );
    });

    return el(
      "p",
      {
        class: "db-rating",
        attrs: {
          "aria-label": t("common.rating", { value: value.toFixed(1) }),
        },
      },
      el("span", { class: "db-rating__stars" }, ...icons),
      showValue && value > 0
        ? el("span", { class: "db-rating__value" }, value.toFixed(1))
        : null,
    );
  }

  Object.assign(DB, { Rating: { node } });
})();
