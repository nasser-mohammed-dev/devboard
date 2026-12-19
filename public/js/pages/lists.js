// ============================================================
// js/pages/lists.js — the Lists category page
//
// Six kinds (product, service, project, ad, freelance work, digital product)
// over one unified create/edit form. All the behaviour lives in
// js/views/entry-page.js, which Content shares; this file says which
// collection and which detail page.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  /**
   * The Lists category page. The behaviour lives in views/entry-page.js; this file only says which collection
   * and detail page.
   * Used by: public/js/pages/lists.js:30 (ListsPage (passed as a value))
   */
  class ListsPage extends DB.EntryPage {
    /**
     * Tells the shared entry page it is showing Lists and that its detail page is list-item.html.
     * Used by: public/js/pages/lists.js:30 (ListsPage booted here (new PageClass()))
     */
    constructor() {
      super("lists", "list-item.html");
    }
  }

  DB.BasePage.boot(ListsPage);
})();
