// ============================================================
// js/pages/content.js — the Content category page
//
// Seven kinds (post, article, job, announcement, opportunity, event, news)
// over the same unified form Lists uses. The behaviour is in
// js/views/entry-page.js; this file says which collection and detail page.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  /**
   * The Content category page. The behaviour lives in views/entry-page.js; this file only says which
   * collection and detail page.
   * Used by: public/js/pages/content.js:29 (ContentPage (passed as a value))
   */
  class ContentPage extends DB.EntryPage {
    /**
     * Tells the shared entry page it is showing Content and that its detail page is content-item.html.
     * Used by: public/js/pages/content.js:29 (ContentPage booted here (new PageClass()))
     */
    constructor() {
      super("content", "content-item.html");
    }
  }

  DB.BasePage.boot(ContentPage);
})();
