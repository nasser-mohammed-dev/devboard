// ============================================================
// js/pages/list-item.js — one list entry by id
//
// The detail page of a Lists entry: gallery, title, category, price,
// description, the two optional fields, and the edit and delete actions.
// The behaviour is in js/views/entry-detail.js, which Content shares.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  /**
   * The detail page of one Lists entry.
   * Used by: public/js/pages/list-item.js:28 (ListItemPage (passed as a value))
   */
  class ListItemPage extends DB.EntryDetailPage {
    /**
     * Tells the shared detail page it is showing Lists and that its back link is lists.html.
     * Used by: public/js/pages/list-item.js:28 (ListItemPage booted here (new PageClass()))
     */
    constructor() {
      super("lists", "lists.html");
    }
  }

  DB.BasePage.boot(ListItemPage);
})();
