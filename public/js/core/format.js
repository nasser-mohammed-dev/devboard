// ============================================================
// js/core/format.js — numbers, dates and initials, all through Intl
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  /**
   * A whole number with thousands separators, en-GB.
   * Used by: public/js/pages/dashboard.js:58 (number()), public/js/pages/dashboard.js:100 (number()), public/js/pages/dashboard.js:109 (number()), public/js/pages/dashboard.js:114 (number()), +5 more in docs/CODE-MAP.md
   */
  const number = (value) =>
    new Intl.NumberFormat("en-GB").format(Number(value) || 0);

  /**
   * A price in US dollars with two decimals at most.
   * Used by: public/js/core/format.js:69 (currency (passed as a value)), public/js/views/entry-detail.js:146 (currency()), public/js/views/entry-detail.js:177 (currency()), public/js/views/item-view.js:110 (currency()), +2 more in docs/CODE-MAP.md
   */
  const currency = (value) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(Number(value) || 0);

  /**
   * A decimal with no trailing zeros, used for hours and ratings.
   * Used by: public/js/core/format.js:69 (decimal (passed as a value))
   */
  const decimal = (value) =>
    new Intl.NumberFormat("en-GB", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(Number(value) || 0);

  /**
   * "2023-11-30" or an ISO stamp -> "Nov 30, 2023"; anything unreadable stays as it came
   * Used by: public/js/core/format.js:69 (date (passed as a value)), public/js/pages/dashboard.js:91 (date()), public/js/pages/favorites.js:100 (date()), public/js/pages/feeds.js:112 (DB.date()), +12 more in docs/CODE-MAP.md
   */
  function date(value) {
    if (!value) return "—";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return String(value);
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(parsed);
  }

  /**
   * A number of hours with the unit appended, for the timesheet column.
   * Used by: public/js/core/format.js:69 (hours (passed as a value))
   */
  const hours = (value) => `${decimal(value)} h`;

  /**
   * Part over total as a whole percentage, and zero when the total is zero.
   * Used by: public/js/core/format.js:69 (percent (passed as a value)), public/js/pages/dashboard.js:15 (percent (imported from DB))
   */
  const percent = (part, total) =>
    total > 0 ? Math.round((part / total) * 100) : 0;

  /**
   * "Layla Mansour" -> "LM"
   * Used by: public/js/core/format.js:69 (initials (passed as a value)), public/js/core/pictures.js:117 (initials()), public/js/pages/team-member.js:117 (initials()), public/js/pages/team.js:171 (initials()), +6 more in docs/CODE-MAP.md
   */
  function initials(name = "") {
    return (
      String(name)
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        // Anonymous per-item callback for part[0].map(), inside initials.
        .map((part) => part[0].toUpperCase())
        .join("")
    );
  }

  Object.assign(DB, {
    number,
    currency,
    decimal,
    date,
    hours,
    percent,
    initials,
  });
})();
