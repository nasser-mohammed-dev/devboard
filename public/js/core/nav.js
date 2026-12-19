// ============================================================
// js/core/nav.js — the pages of the app, in sidebar order
//
// One list, read by core/layout.js. The label is an i18n key, so the sidebar
// follows the language without a second dictionary.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  const NAV = [
    {
      group: "nav.group.main",
      items: [
        { href: "index.html", labelKey: "nav.dashboard", icon: "dashboard" },
        { href: "feeds.html", labelKey: "nav.feeds", icon: "rss_feed" },
        { href: "my-feeds.html", labelKey: "nav.myFeeds", icon: "edit_note" },
      ],
    },
    {
      group: "nav.group.library",
      items: [
        { href: "lists.html", labelKey: "nav.lists", icon: "view_quilt" },
        { href: "content.html", labelKey: "nav.content", icon: "article" },
        { href: "users.html", labelKey: "nav.users", icon: "group" },
        { href: "team.html", labelKey: "nav.team", icon: "groups" },
        { href: "favorites.html", labelKey: "nav.favorites", icon: "star" },
      ],
    },
    {
      group: "nav.group.account",
      items: [
        {
          href: "profile.html",
          labelKey: "nav.profile",
          icon: "account_circle",
        },
        { href: "settings.html", labelKey: "nav.settings", icon: "settings" },
      ],
    },
    {
      group: "nav.group.system",
      // The developer tools are reached from Settings, not from here; the
      // styleguide is the part of that page the sidebar keeps a way into.
      items: [
        { href: "devtools.html", labelKey: "nav.styleguide", icon: "palette" },
      ],
    },
  ];

  Object.assign(DB, { NAV });
})();
