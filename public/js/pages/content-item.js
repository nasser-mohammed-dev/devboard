// ============================================================
// js/pages/content-item.js — one content entry by id
//
// The detail page of a Content entry: gallery, title, category, the body, the
// two optional fields, and the edit and delete actions. The behaviour is in
// js/views/entry-detail.js, which Lists shares.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  /**
   * The detail page of one Content entry. Two lines: the collection and the page to go back to.
   * Used by: public/js/pages/content-item.js:28 (ContentItemPage (passed as a value))
   */
  class ContentItemPage extends DB.EntryDetailPage {
    /**
     * Tells the shared detail page it is showing Content and that its back link is content.html.
     * Used by: public/js/pages/content-item.js:28 (ContentItemPage booted here (new PageClass()))
     */
    constructor() {
      super("content", "content.html");
    }
  }

  DB.BasePage.boot(ContentItemPage);
})();
