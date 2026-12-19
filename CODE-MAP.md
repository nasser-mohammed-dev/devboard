# DevBoard - code map

Every folder and every file in this project, and every function with a line link to where it
runs. The same information sits in the code as a doc comment above each function, so you can
read it where you are editing.

This map covers 443 named symbols: 401 functions and 42 classes, plus
387 anonymous callbacks, across 58 source files and 16 pages. It is generated from the code by
`node tools/docmap.mjs --write`; the check mode proves the links still point at the right line.

## How to use the links

| Where you are | What works |
| --- | --- |
| This file on GitHub | Every link below opens the file at that line. |
| This file in VS Code preview | Same, through the built-in markdown preview. |
| A comment in the source | `public/js/core/star.js:43` is clickable with Ctrl/Cmd+click; VS Code resolves it from the project root. A bare `Owner.method` in the same comment is the symbol to search for when the line has moved. |

Line numbers move when the file changes. `node tools/docmap.mjs --check` reports every link
whose line no longer holds the symbol, and `--write` refreshes them all, in the code and here.

## How a page starts

1. The HTML page loads its scripts in order (see each page below). `js/core/*` first: they register themselves on `window.DB`.
2. `js/pages/<name>.js` defines one class that extends `BasePage` and ends with `DB.BasePage.boot(PageClass)`.
3. `BasePage.boot` waits for the DOM and calls `start()` on a new instance.
4. `start()` builds the shell (`Layout.mount`), translates the static text (`I18n.apply`), checks the sign-in gate (`guard`), then calls the page's `mount()` and `bind()`.
5. `mount()` paints; `bind()` attaches listeners, usually one delegated listener per page root.

## Folders

| Folder | What lives there |
| --- | --- |
| `project root/` | The project root: the two guides, this map, the npm manifest and the page generator. |
| `public/` | The site as it is served: fifteen HTML pages, the compiled CSS, the JavaScript, the fonts and the vendored libraries. |
| `public/css/` | Compiled stylesheets. Both files are build output; the sources are in src/. |
| `public/js/` | First-party JavaScript, in four layers: core (services and components), views (shared page bodies), pages (one class per page) and i18n (the two dictionaries). |
| `public/js/core/` | Services and components that every page can use: storage, HTTP clients, the auth store, the layout, the DOM helpers. |
| `public/js/views/` | Page bodies shared by more than one page: the entry list, the entry detail page, the two forms and the item renderer. |
| `public/js/pages/` | One class per page. Each file is loaded only by its own HTML page and ends with BasePage.boot(PageClass). |
| `public/js/i18n/` | The English and French dictionaries and the translate helper. |
| `public/vendor/` | Third-party code, copied in as-is: Bootstrap, jQuery and the self-hosted fonts. Not documented function by function. |
| `public/vendor/fonts/` | Self-hosted font files and the @font-face rules that use them. |
| `src/` | Sources that are compiled into public/: the SCSS and the Tailwind entry. |
| `src/scss/` | The 7-1 Sass layout: abstracts (variables, functions, mixins), base, layout, components, pages, themes and the vendor bridge. Compiled to public/css/main.css. |
| `src/scss/abstracts/` | Design tokens and helpers: colours, spacing, the breakpoint mixin and the small functions every partial uses. |
| `src/scss/base/` | What applies to the whole document: the custom properties, typography, the accent colours and the helper classes. |
| `src/scss/layout/` | The shell around a page: the sidebar, the header and the grid that holds them. |
| `src/scss/components/` | One partial per component: buttons, cards, badges, the table, the modal, the toast, the picker, the pager and the rest. |
| `src/scss/pages/` | The parts of a page that are not a shared component. |
| `src/scss/themes/` | The dark theme overrides. |
| `src/scss/vendors/` | The few rules that bend Bootstrap to this design. |
| `src/tailwind/` | The Tailwind entry: the theme tokens and the utilities the markup uses. |
| `tests/` | Four dependency-light checks driven by headless Chrome: i18n coverage, the profile flow, pictures, and the end-to-end pass over every page. |
| `tools/` | Development scripts: the screenshot runner and the tool that keeps this map and the doc comments true. |
| `screenshots/` | Twenty-seven PNGs produced by tools/screenshots.mjs. Build output: regenerate, do not edit. |

## Pages

| Page | What it shows | Scripts it loads |
| --- | --- | --- |
| [index.html](public/index.html#L1) | Dashboard: the feed counts, the owner's own counts, the favourites and the team, and the newest entries. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/pages/dashboard.js` |
| [feeds.html](public/feeds.html#L1) | The read-only feeds: one tab per source. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/views/item-view.js`<br>`js/pages/feeds.js` |
| [my-feeds.html](public/my-feeds.html#L1) | The owner's own feed items. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/views/item-view.js`<br>`js/views/entry-form.js`<br>`js/pages/my-feeds.js` |
| [lists.html](public/lists.html#L1) | Lists: the six kinds of list entry. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/views/item-view.js`<br>`js/views/entry-form.js`<br>`js/views/entry-page.js`<br>`js/pages/lists.js` |
| [list-item.html](public/list-item.html#L1) | One Lists entry. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/views/item-view.js`<br>`js/views/entry-form.js`<br>`js/views/entry-detail.js`<br>`js/pages/list-item.js` |
| [content.html](public/content.html#L1) | Content: the seven kinds of content entry. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/views/item-view.js`<br>`js/views/entry-form.js`<br>`js/views/entry-page.js`<br>`js/pages/content.js` |
| [content-item.html](public/content-item.html#L1) | One Content entry. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/views/item-view.js`<br>`js/views/entry-form.js`<br>`js/views/entry-detail.js`<br>`js/pages/content-item.js` |
| [users.html](public/users.html#L1) | Every person across the feeds, merged by email. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/pages/users.js` |
| [team.html](public/team.html#L1) | The team, active and suspended. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/views/team-form.js`<br>`js/pages/team.js` |
| [team-member.html](public/team-member.html#L1) | One team member. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/views/team-form.js`<br>`js/pages/team-member.js` |
| [favorites.html](public/favorites.html#L1) | The starred items, grouped by source. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/pages/favorites.js` |
| [profile.html](public/profile.html#L1) | The account summary and its editor. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/pages/profile.js` |
| [settings.html](public/settings.html#L1) | Theme, language, accent, page size and the view per section. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/pages/settings.js` |
| [devtools.html](public/devtools.html#L1) | The styleguide and the developer tools, behind a lock. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/pages/devtools.js` |
| [login.html](public/login.html#L1) | Sign in, and create an account, in two tabs. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/pages/login.js` |
| [register.html](public/register.html#L1) | Create an account on its own page. | `js/i18n/en.js`<br>`js/i18n/fr.js`<br>`js/i18n/i18n.js`<br>`js/core/utils.js`<br>`js/core/format.js`<br>`js/core/validation.js`<br>`js/core/api-client.js`<br>`js/core/erp-client.js`<br>`js/core/dummy-client.js`<br>`js/core/feeds-client.js`<br>`js/core/people.js`<br>`js/core/auth.js`<br>`js/core/pictures.js`<br>`js/core/demo-data.js`<br>`js/core/entries-store.js`<br>`js/core/team-store.js`<br>`js/core/favorites-store.js`<br>`js/core/settings.js`<br>`js/core/theme.js`<br>`js/core/toast.js`<br>`js/core/modal.js`<br>`js/core/table.js`<br>`js/core/rating.js`<br>`js/core/view-switch.js`<br>`js/core/picker.js`<br>`js/core/star.js`<br>`js/core/nav.js`<br>`js/core/account-menu.js`<br>`js/core/layout.js`<br>`js/core/base-page.js`<br>`js/pages/register.js` |

Each page also loads the six `js/core` files it needs; the list above is the exact order from the file itself.

## Source files and their functions

Each section below is one file. The table lists its classes and functions in file order, with
the line each one starts on and up to three places it is used.

### `build_pages.py`

> Generates the fifteen HTML pages from one shared shell, so the head, the sidebar and the script order are written once.

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `page` | [77](build_pages.py#L77) | Wraps a page body in the shell every page shares: head, sidebar, header and the closing tags. | [build_pages.py:76](build_pages.py#L76), [build_pages.py:147](build_pages.py#L147), [build_pages.py:160](build_pages.py#L160) +14 |
| `head` | [95](build_pages.py#L95) | The page head: title, fonts, the two stylesheets and the inline script that applies the saved theme and language before the first paint. | [build_pages.py:94](build_pages.py#L94), [build_pages.py:107](build_pages.py#L107), [build_pages.py:150](build_pages.py#L150) +2 |
| `head_row` | [104](build_pages.py#L104) | The title row at the top of a page: heading, subtitle and the optional action button. | [build_pages.py:103](build_pages.py#L103), [build_pages.py:164](build_pages.py#L164), [build_pages.py:179](build_pages.py#L179) |
| `search` | [116](build_pages.py#L116) | The search box of a toolbar. | [build_pages.py:115](build_pages.py#L115), [build_pages.py:155](build_pages.py#L155), [build_pages.py:166](build_pages.py#L166) +2 |
| `pager` | [125](build_pages.py#L125) | The pager under a list: the total, previous, the page number and next. | [build_pages.py:124](build_pages.py#L124), [build_pages.py:159](build_pages.py#L159), [build_pages.py:170](build_pages.py#L170) +2 |
| `items_block` | [142](build_pages.py#L142) | The host a page paints its items into, plus the view switch that decides grid or list. | [build_pages.py:141](build_pages.py#L141), [build_pages.py:159](build_pages.py#L159), [build_pages.py:170](build_pages.py#L170) +1 |
| `category_main` | [178](build_pages.py#L178) | ---------- lists and content: one shape, two collections ---------- The body of a category page such as Lists or Content: title row, toolbar, items and pager. | [build_pages.py:177](build_pages.py#L177), [build_pages.py:189](build_pages.py#L189), [build_pages.py:191](build_pages.py#L191) |
| `setting` | [237](build_pages.py#L237) | One settings row: a label, a description and the element the page paints the control into. | [build_pages.py:236](build_pages.py#L236), [build_pages.py:249](build_pages.py#L249), [build_pages.py:250](build_pages.py#L250) +5 |

### `public/js/core/account-menu.js`

> the sidebar Two hosts, one state: the chip at the bottom of the sidebar says who is signed in, the button in the header opens the menu. Both are rebuilt from the account, so a sign-in, a sign-out or an edited name is one refresh().

Loaded by: [content-item.html](public/content-item.html#L76), [content.html](public/content.html#L106), [devtools.html](public/devtools.html#L76) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**AccountMenu** (class)` | [21](public/js/core/account-menu.js#L21) | The avatar and name chip in the page header, and the menu it opens. One instance for the whole shell, painted by core/layout.js. | [account-menu.js:32](public/js/core/account-menu.js#L32), [account-menu.js:33](public/js/core/account-menu.js#L33), [account-menu.js:67](public/js/core/account-menu.js#L67) +4 |
| `AccountMenu.mount` | [29](public/js/core/account-menu.js#L29) | Called once by the layout, with the two places to fill | [layout.js:50](public/js/core/layout.js#L50) |
| `AccountMenu.refresh` | [41](public/js/core/account-menu.js#L41) | Repaints the chip and the menu after the account changes: sign-in, sign-out, a new name or a new profile picture. | [account-menu.js:32](public/js/core/account-menu.js#L32), [profile.js:83](public/js/pages/profile.js#L83), [profile.js:210](public/js/pages/profile.js#L210) |
| `AccountMenu.#menu` | [76](public/js/core/account-menu.js#L76) | Builds the dropdown list of account actions for the signed-in account, or the sign-in / create-account pair for a visitor. | [account-menu.js:67](public/js/core/account-menu.js#L67) |
| `AccountMenu.#bind` | [106](public/js/core/account-menu.js#L106) | Listens once on the menu host and turns a click on [data-account-action] into the matching action: profile, settings, sign out. | [account-menu.js:33](public/js/core/account-menu.js#L33) |

### `public/js/core/api-client.js`

> One service: the databasesample ERP mock. A collection comes back as a bare JSON array and the row count sits in the X-Total-Count header, so this class reads that header and hands the pages { rows, total }. It only ever reads: this build sends no write to any API. OOP: a class with private fields, a static shared instance and an Error subclass that carries the status and a readable message.

Loaded by: [content-item.html](public/content-item.html#L55), [content.html](public/content.html#L85), [devtools.html](public/devtools.html#L55) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**ApiError** (class)` | [25](public/js/core/api-client.js#L25) | An error that carries the HTTP status and a readable message | [api-client.js:173](public/js/core/api-client.js#L173), [api-client.js:184](public/js/core/api-client.js#L184), [api-client.js:186](public/js/core/api-client.js#L186) +7 |
| `**ApiClient** (class)` | [65](public/js/core/api-client.js#L65) | A small JSON-over-HTTP client for one base URL: single pages, every page of a collection, and a request history for the devtools. | [api-client.js:73](public/js/core/api-client.js#L73), [api-client.js:193](public/js/core/api-client.js#L193), [erp-client.js:40](public/js/core/erp-client.js#L40) |
| `ApiError.constructor` | [31](public/js/core/api-client.js#L31) | Stores the status, URL and code on the error and keeps the original cause, so the caller can tell a timeout from an offline failure. | [api-client.js:173](public/js/core/api-client.js#L173), [api-client.js:184](public/js/core/api-client.js#L184), [api-client.js:186](public/js/core/api-client.js#L186) |
| `ApiError.isOffline` | [43](public/js/core/api-client.js#L43) | True when the request never reached the server, which is what the message picks up on. | not called anywhere |
| `ApiError.userMessage` | [52](public/js/core/api-client.js#L52) | The sentence shown to the reader for this failure: offline, not found, server error, timeout, or the raw message as a last resort. | not called anywhere |
| `ApiClient.shared` | [72](public/js/core/api-client.js#L72) | The single shared client for the JSON mock API, created on first use. | not called anywhere |
| `ApiClient.constructor` | [86](public/js/core/api-client.js#L86) | Normalises the base URL to end with a slash and stores the timeout; the trailing slash keeps new URL() from dropping the mock's prefix. | [api-client.js:73](public/js/core/api-client.js#L73) |
| `ApiClient.baseUrl` | [97](public/js/core/api-client.js#L97) | The base URL this client was built with. | [erp-client.js:49](public/js/core/erp-client.js#L49) |
| `ApiClient.history` | [105](public/js/core/api-client.js#L105) | The latest requests, handy from the console while debugging | not called anywhere |
| `ApiClient.page` | [118](public/js/core/api-client.js#L118) | One page of a collection with its total count. @returns {Promise<{rows: Array, total: number, page: number, limit: number}>} | [api-client.js:131](public/js/core/api-client.js#L131), [api-client.js:138](public/js/core/api-client.js#L138) |
| `ApiClient.getAll` | [130](public/js/core/api-client.js#L130) | Every row of a collection, a few pages at a time | [erp-client.js:57](public/js/core/erp-client.js#L57), [erp-client.js:65](public/js/core/erp-client.js#L65), [erp-client.js:73](public/js/core/erp-client.js#L73) |
| `ApiClient.#url` | [148](public/js/core/api-client.js#L148) | Builds the URL with the query string, skipping empty values | [api-client.js:110](public/js/core/api-client.js#L110), [api-client.js:121](public/js/core/api-client.js#L121) |
| `ApiClient.#request` | [164](public/js/core/api-client.js#L164) | Performs the fetch with a timeout, turns a failed response into an ApiError and returns the parsed body, with the total count when asked. | [api-client.js:110](public/js/core/api-client.js#L110), [api-client.js:121](public/js/core/api-client.js#L121) |

### `public/js/core/auth.js`

> There is no auth server: the account lives in localStorage, the password is stored as a salted SHA-256 hash, and the session is the account id. That is enough to demonstrate a real sign-up, sign-in and gate, and it is honest about being browser-local. The account is also the root of everything the owner keeps: the pictures (core/pictures.js) and the stars (core/favorites-store.js) hang off it. Both write through commit(), so there is one place that saves an account.

Loaded by: [content-item.html](public/content-item.html#L60), [content.html](public/content.html#L90), [devtools.html](public/devtools.html#L60) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**AuthError** (class)` | [27](public/js/core/auth.js#L27) | A code the form can turn into a sentence, never a sentence itself | [auth.js:166](public/js/core/auth.js#L166), [auth.js:167](public/js/core/auth.js#L167), [auth.js:168](public/js/core/auth.js#L168) +7 |
| `**Auth** (class)` | [89](public/js/core/auth.js#L89) | The account store: registration, sign-in, sign-out, profile edits, favourites and pictures, all kept in localStorage per account. | [account-menu.js:42](public/js/core/account-menu.js#L42), [account-menu.js:111](public/js/core/account-menu.js#L111), [auth.js:98](public/js/core/auth.js#L98) +30 |
| `AuthError.constructor` | [32](public/js/core/auth.js#L32) | Takes the i18n key of the message instead of a sentence, so the same error reads in English or French. | [auth.js:166](public/js/core/auth.js#L166), [auth.js:167](public/js/core/auth.js#L167), [auth.js:168](public/js/core/auth.js#L168) +6 |
| `AuthError.message` | [43](public/js/core/auth.js#L43) | Translates the stored key at the moment the error is shown, not when it was thrown. | not called anywhere |
| `normalizeEmail` | [61](public/js/core/auth.js#L61) | Trims and lowercases an address so the same person cannot register twice with different capitals. | [auth.js:165](public/js/core/auth.js#L165), [auth.js:202](public/js/core/auth.js#L202) |
| `newId` | [66](public/js/core/auth.js#L66) | A short unique id with a prefix, for accounts, entries and team members. | [auth.js:175](public/js/core/auth.js#L175), [entries-store.js:120](public/js/core/entries-store.js#L120), [team-store.js:101](public/js/core/team-store.js#L101) |
| `makeSalt` | [71](public/js/core/auth.js#L71) | A random salt for the password digest, so two accounts with the same password do not store the same hash. | [auth.js:172](public/js/core/auth.js#L172) |
| `digest` | [77](public/js/core/auth.js#L77) | SHA-256 of salt + password, as hex. The password itself is never stored. | [auth.js:182](public/js/core/auth.js#L182), [auth.js:204](public/js/core/auth.js#L204) |
| `Auth.instance` | [97](public/js/core/auth.js#L97) | The single Auth object every page shares. | [account-menu.js:42](public/js/core/account-menu.js#L42), [account-menu.js:111](public/js/core/account-menu.js#L111), [auth.js:117](public/js/core/auth.js#L117) +24 |
| `Auth.onChange` | [106](public/js/core/auth.js#L106) | Subscribes to account changes and returns the function that unsubscribes. | not called anywhere |
| `Auth.#emit` | [116](public/js/core/auth.js#L116) | Tells every subscriber the account changed, so the header chip and the open page can repaint. | [auth.js:191](public/js/core/auth.js#L191), [auth.js:206](public/js/core/auth.js#L206), [auth.js:216](public/js/core/auth.js#L216) +1 |
| `Auth.accounts` | [124](public/js/core/auth.js#L124) | Every account stored in this browser, or an empty list if the stored JSON is unreadable. | not called anywhere |
| `Auth.#save` | [137](public/js/core/auth.js#L137) | Writes the account list back to localStorage. The one place that does. | [auth.js:189](public/js/core/auth.js#L189), [auth.js:249](public/js/core/auth.js#L249), [auth.js:262](public/js/core/auth.js#L262) |
| `Auth.current` | [145](public/js/core/auth.js#L145) | The signed-in account, or null | [account-menu.js:42](public/js/core/account-menu.js#L42), [auth.js:117](public/js/core/auth.js#L117), [entries-store.js:157](public/js/core/entries-store.js#L157) +11 |
| `Auth.isSignedIn` | [155](public/js/core/auth.js#L155) | Whether there is a signed-in account, which is what the page guard and the star button check. | [base-page.js:55](public/js/core/base-page.js#L55), [star.js:76](public/js/core/star.js#L76) |
| `Auth.register` | [163](public/js/core/auth.js#L163) | Validates the fields, then creates the account and signs it in | not called anywhere |
| `Auth.login` | [200](public/js/core/auth.js#L200) | Checks an email and password against the stored digest and signs the account in, or throws AuthError with the reason. | not called anywhere |
| `Auth.signOut` | [214](public/js/core/auth.js#L214) | Clears the session and notifies subscribers. The account itself stays in the browser. | [account-menu.js:111](public/js/core/account-menu.js#L111), [profile.js:124](public/js/pages/profile.js#L124), [settings.js:55](public/js/pages/settings.js#L55) +2 |
| `Auth.update` | [223](public/js/core/auth.js#L223) | Applies the profile fields, then keeps the account in step | [profile.js:82](public/js/pages/profile.js#L82) |
| `Auth.commit` | [238](public/js/core/auth.js#L238) | The one way an account is written: mutate a copy of the signed-in account, save it, and tell every listener. The picture store and the favorites store go through here instead of touching localStorage. | [favorites-store.js:76](public/js/core/favorites-store.js#L76), [favorites-store.js:101](public/js/core/favorites-store.js#L101), [pictures.js:72](public/js/core/pictures.js#L72) +3 |
| `Auth.removeAccount` | [258](public/js/core/auth.js#L258) | Deletes the signed-in account, its pictures and its session from this browser. | [profile.js:147](public/js/pages/profile.js#L147) |
| `nextPage` | [271](public/js/core/auth.js#L271) | The page a visitor wanted, kept across the sign-in round trip | [auth.js:287](public/js/core/auth.js#L287), [login.js:110](public/js/pages/login.js#L110), [login.js:135](public/js/pages/login.js#L135) +2 |
| `loginUrl` | [280](public/js/core/auth.js#L280) | The sign-in URL carrying where to come back to, so a guard can send a visitor there and return them. | [account-menu.js:94](public/js/core/account-menu.js#L94), [auth.js:287](public/js/core/auth.js#L287), [settings.js:112](public/js/core/settings.js#L112) +1 |
| `registerUrl` | [285](public/js/core/auth.js#L285) | The create-account URL carrying where to come back to. | [auth.js:287](public/js/core/auth.js#L287), [settings.js:121](public/js/core/settings.js#L121), [login.js:110](public/js/pages/login.js#L110) |

### `public/js/core/base-page.js`

> Each page file defines one class that extends BasePage and implements mount() and bind(). BasePage owns the order: build the shell, translate the static text, run the gate, mount, bind, and turn any thrown error into a readable state with a retry button.

Loaded by: [content-item.html](public/content-item.html#L78), [content.html](public/content.html#L108), [devtools.html](public/devtools.html#L78) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**BasePage** (class)` | [21](public/js/core/base-page.js#L21) | What every page shares: the shell, the language pass, the sign-in gate, the error panel and the boot order mount() then bind(). | [base-page.js:107](public/js/core/base-page.js#L107), [content-item.js:28](public/js/pages/content-item.js#L28), [content.js:29](public/js/pages/content.js#L29) +28 |
| `BasePage.constructor` | [26](public/js/core/base-page.js#L26) | Grabs the auth object and the page body element every subclass renders into. | [entry-detail.js:29](public/js/views/entry-detail.js#L29), [entry-page.js:34](public/js/views/entry-page.js#L34) |
| `BasePage.start` | [36](public/js/core/base-page.js#L36) | Runs a page: build the shell, translate the static text, check the gate, then mount() and bind(), turning any throw into a readable error panel. | [base-page.js:103](public/js/core/base-page.js#L103) |
| `BasePage.guard` | [54](public/js/core/base-page.js#L54) | Pages that need an account carry data-requires-auth on <body> | [base-page.js:39](public/js/core/base-page.js#L39) |
| `BasePage.renderGate` | [64](public/js/core/base-page.js#L64) | The panel a visitor sees instead of the page, built in core/settings.js | [base-page.js:56](public/js/core/base-page.js#L56) |
| `BasePage.stateBlock` | [73](public/js/core/base-page.js#L73) | A message block for an empty list or a failed request | [base-page.js:84](public/js/core/base-page.js#L84) |
| `BasePage.showError` | [81](public/js/core/base-page.js#L81) | Turns any failure into the same block, with a retry button | [base-page.js:46](public/js/core/base-page.js#L46) |
| `BasePage.boot` | [101](public/js/core/base-page.js#L101) | Waits for the DOM, then runs the page | [content-item.js:28](public/js/pages/content-item.js#L28), [content.js:29](public/js/pages/content.js#L29), [dashboard.js:132](public/js/pages/dashboard.js#L132) +13 |

### `public/js/core/demo-data.js`

> Four list entries, four content entries, two feed entries and five team members, so the pages are not empty on the first visit. Each store copies this once, into that account's own keys, and marks the copy as seeded: an entry the owner deletes stays deleted, and nothing is ever re-seeded over their own work. The pictures are small SVGs written inline as data URLs. That keeps the samples working from disk with no image files to ship.

Loaded by: [content-item.html](public/content-item.html#L62), [content.html](public/content.html#L92), [devtools.html](public/devtools.html#L62) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `swatch` | [23](public/js/core/demo-data.js#L23) | A 480x300 gradient card with the entry's initial, as a data URL | [demo-data.js:40](public/js/core/demo-data.js#L40), [demo-data.js:46](public/js/core/demo-data.js#L46), [demo-data.js:52](public/js/core/demo-data.js#L52) +4 |

### `public/js/core/dummy-client.js`

> DummyJSON answers a collection inside an envelope: { products, total, skip, limit }, and one item as a bare object. That shape is nothing like the ERP mock's bare array plus X-Total-Count header, which is why this source has its own client instead of one client with two base URLs. DummyJSON does answer POST, PUT and DELETE. This build never calls them: the two resources below are the only ones the app reads, and both are GET.

Loaded by: [content-item.html](public/content-item.html#L57), [content.html](public/content.html#L87), [devtools.html](public/devtools.html#L57) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**DummyClient** (class)` | [27](public/js/core/dummy-client.js#L27) | The client for the DummyJSON mock shop: products and users, unwrapped from that API's envelope shape. | [dummy-client.js:35](public/js/core/dummy-client.js#L35), [dummy-client.js:139](public/js/core/dummy-client.js#L139) |
| `DummyClient.shared` | [34](public/js/core/dummy-client.js#L34) | The single shared DummyJSON client. | [feeds-client.js:169](public/js/core/feeds-client.js#L169), [feeds-client.js:190](public/js/core/feeds-client.js#L190), [people.js:29](public/js/core/people.js#L29) |
| `DummyClient.constructor` | [47](public/js/core/dummy-client.js#L47) | Stores the base URL and the timeout, normalising the trailing slash. | [dummy-client.js:35](public/js/core/dummy-client.js#L35) |
| `DummyClient.baseUrl` | [56](public/js/core/dummy-client.js#L56) | The base URL of the mock shop API. | not called anywhere |
| `DummyClient.history` | [64](public/js/core/dummy-client.js#L64) | The latest requests, handy from the console while debugging | not called anywhere |
| `DummyClient.products` | [72](public/js/core/dummy-client.js#L72) | 194 products; limit: 0 asks for every one of them | [feeds-client.js:190](public/js/core/feeds-client.js#L190) |
| `DummyClient.users` | [80](public/js/core/dummy-client.js#L80) | 208 users; limit: 0 asks for every one of them | [feeds-client.js:169](public/js/core/feeds-client.js#L169), [people.js:29](public/js/core/people.js#L29) |
| `DummyClient.#collection` | [88](public/js/core/dummy-client.js#L88) | One collection, unwrapped: { rows, total } | [dummy-client.js:73](public/js/core/dummy-client.js#L73), [dummy-client.js:81](public/js/core/dummy-client.js#L81) |
| `DummyClient.#url` | [98](public/js/core/dummy-client.js#L98) | Builds the request URL with its query string. | [dummy-client.js:112](public/js/core/dummy-client.js#L112) |
| `DummyClient.#request` | [111](public/js/core/dummy-client.js#L111) | Performs the fetch with a timeout and a readable failure, the same way the JSON client does. | [dummy-client.js:89](public/js/core/dummy-client.js#L89) |

### `public/js/core/entries-store.js`

> and their own feed, in one store per account One collection per surface ('lists', 'content', 'mine'), one key per account (devboard:entries:<accountId>), and one shape for all three: { id, category, title, bio, description, price, images[], extra1, extra2, createdAt, updatedAt } The three surfaces differ only in the kinds they offer and in which fields the form shows, so one store serves all of them and the form reads the kinds from here instead of carrying its own copy.

Loaded by: [content-item.html](public/content-item.html#L63), [content.html](public/content.html#L93), [devtools.html](public/devtools.html#L63) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**Entries** (class)` | [51](public/js/core/entries-store.js#L51) | The owner's own entries in Lists and Content and My Feeds, stored per account in localStorage, seeded with demo rows on first use. | [entries-store.js:81](public/js/core/entries-store.js#L81), [entries-store.js:88](public/js/core/entries-store.js#L88), [entries-store.js:96](public/js/core/entries-store.js#L96) +26 |
| `KEY` | [33](public/js/core/entries-store.js#L33) | The localStorage key an account's entries are stored under. | [entries-store.js:162](public/js/core/entries-store.js#L162), [entries-store.js:204](public/js/core/entries-store.js#L204), [team-store.js:144](public/js/core/team-store.js#L144) +1 |
| `stamp` | [39](public/js/core/entries-store.js#L39) | The current time as an ISO string, used as the created/updated stamp of a new entry. | [entries-store.js:119](public/js/core/entries-store.js#L119), [entries-store.js:120](public/js/core/entries-store.js#L120), [team-store.js:95](public/js/core/team-store.js#L95) +5 |
| `newId` | [44](public/js/core/entries-store.js#L44) | A new entry id. | [auth.js:175](public/js/core/auth.js#L175), [entries-store.js:120](public/js/core/entries-store.js#L120), [team-store.js:101](public/js/core/team-store.js#L101) |
| `Entries.collections` | [56](public/js/core/entries-store.js#L56) | The collection names: lists, content and mine. | not called anywhere |
| `Entries.kinds` | [64](public/js/core/entries-store.js#L64) | The categories offered for one collection, which fill the category filter and the create form. | [entry-form.js:45](public/js/views/entry-form.js#L45), [entry-page.js:100](public/js/views/entry-page.js#L100) |
| `Entries.maxImages` | [72](public/js/core/entries-store.js#L72) | How many pictures an entry may carry, which the form and the picker both enforce. | [entry-form.js:69](public/js/views/entry-form.js#L69) |
| `Entries.all` | [80](public/js/core/entries-store.js#L80) | Newest first, which is the order every list on the pages uses | [entries-store.js:146](public/js/core/entries-store.js#L146), [my-feeds.js:126](public/js/pages/my-feeds.js#L126), [entry-page.js:159](public/js/views/entry-page.js#L159) |
| `Entries.count` | [95](public/js/core/entries-store.js#L95) | How many entries one collection holds, for the dashboard tiles. | [dashboard.js:44](public/js/pages/dashboard.js#L44), [dashboard.js:45](public/js/pages/dashboard.js#L45), [dashboard.js:46](public/js/pages/dashboard.js#L46) |
| `Entries.save` | [103](public/js/core/entries-store.js#L103) | Creates when `id` is empty, updates when it is not | [entry-form.js:117](public/js/views/entry-form.js#L117) |
| `Entries.remove` | [131](public/js/core/entries-store.js#L131) | Deletes one entry and writes the list back. | [my-feeds.js:109](public/js/pages/my-feeds.js#L109), [entry-detail.js:104](public/js/views/entry-detail.js#L104), [entry-page.js:143](public/js/views/entry-page.js#L143) |
| `Entries.recent` | [142](public/js/core/entries-store.js#L142) | The newest entries of the three surfaces, for the dashboard | [dashboard.js:82](public/js/pages/dashboard.js#L82) |
| `Entries.#read` | [156](public/js/core/entries-store.js#L156) | The stored payload of the signed-in account. The first read of an account writes the samples from core/demo-data.js and sets `seeded`, so an entry the owner deletes is never put back. | [entries-store.js:81](public/js/core/entries-store.js#L81), [entries-store.js:88](public/js/core/entries-store.js#L88), [entries-store.js:96](public/js/core/entries-store.js#L96) +2 |
| `Entries.#samples` | [178](public/js/core/entries-store.js#L178) | The samples, each with the id and the stamps a stored entry needs | [entries-store.js:168](public/js/core/entries-store.js#L168) |
| `stampAt` | [183](public/js/core/entries-store.js#L183) | An ISO stamp a few minutes in the past, so the seeded demo entries look recently updated. | [entries-store.js:190](public/js/core/entries-store.js#L190), [entries-store.js:191](public/js/core/entries-store.js#L191) |
| `Entries.#write` | [201](public/js/core/entries-store.js#L201) | Writes this account's entries back to localStorage. | [entries-store.js:123](public/js/core/entries-store.js#L123), [entries-store.js:135](public/js/core/entries-store.js#L135), [entries-store.js:169](public/js/core/entries-store.js#L169) |

### `public/js/core/erp-client.js`

> The ERP mock answers a collection as a bare JSON array with the row count in the X-Total-Count header, which is exactly what core/api-client.js reads. This module is the only place that knows the mock's paths, so no page builds a URL and no page carries a base URL of its own.

Loaded by: [content-item.html](public/content-item.html#L56), [content.html](public/content.html#L86), [devtools.html](public/devtools.html#L56) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**ErpClient** (class)` | [22](public/js/core/erp-client.js#L22) | The client for the ERP mock: projects, tasks and employees, read through the JSON client a page at a time. | [erp-client.js:30](public/js/core/erp-client.js#L30), [erp-client.js:92](public/js/core/erp-client.js#L92) |
| `ErpClient.shared` | [29](public/js/core/erp-client.js#L29) | The single shared ERP client. | [feeds-client.js:143](public/js/core/feeds-client.js#L143), [feeds-client.js:211](public/js/core/feeds-client.js#L211), [feeds-client.js:235](public/js/core/feeds-client.js#L235) +2 |
| `ErpClient.constructor` | [40](public/js/core/erp-client.js#L40) | Takes the JSON client to read through, so a test can hand in a different one. | [erp-client.js:30](public/js/core/erp-client.js#L30) |
| `ErpClient.baseUrl` | [48](public/js/core/erp-client.js#L48) | The base URL of the ERP API behind this client. | not called anywhere |
| `ErpClient.projects` | [56](public/js/core/erp-client.js#L56) | 172 projects, every page of them | [feeds-client.js:211](public/js/core/feeds-client.js#L211), [people.js:30](public/js/core/people.js#L30) |
| `ErpClient.tasks` | [64](public/js/core/erp-client.js#L64) | 240 tasks, every page of them | [feeds-client.js:235](public/js/core/feeds-client.js#L235), [people.js:31](public/js/core/people.js#L31) |
| `ErpClient.employees` | [72](public/js/core/erp-client.js#L72) | 100 employees | [feeds-client.js:143](public/js/core/feeds-client.js#L143) |
| `ErpClient.tasksOf` | [82](public/js/core/erp-client.js#L82) | A task row carries task_id, employee_id, task_description, status and due_date and nothing else: there is no project reference, so a task cannot be asked for by project. The feed shows the task and its owner. | not called anywhere |

### `public/js/core/favorites-store.js`

> A star is an entry on the signed-in account: { type: 'feed' | 'entry', source, id, name, note, image, href, addedAt } `source` is the feed source for a read-only item and the collection for one of the owner's own entries, so a feed user and a list entry can carry the same id without colliding. Nothing here calls an API: the list is a small snapshot, which is why the favorites page works when a source is down.

Loaded by: [content-item.html](public/content-item.html#L65), [content.html](public/content.html#L95), [devtools.html](public/devtools.html#L65) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**Favorites** (class)` | [43](public/js/core/favorites-store.js#L43) | The stars: which feed items and entries the account saved, kept on the account record itself. | [favorites-store.js:58](public/js/core/favorites-store.js#L58), [favorites-store.js:66](public/js/core/favorites-store.js#L66), [favorites-store.js:74](public/js/core/favorites-store.js#L74) +9 |
| `same` | [23](public/js/core/favorites-store.js#L23) | Whether two favourites point at the same thing: same type, same source and same id. | [favorites-store.js:58](public/js/core/favorites-store.js#L58), [favorites-store.js:80](public/js/core/favorites-store.js#L80), [favorites-store.js:103](public/js/core/favorites-store.js#L103) |
| `Favorites.all` | [48](public/js/core/favorites-store.js#L48) | Every star of the signed-in account, newest first | [favorites-store.js:58](public/js/core/favorites-store.js#L58), [favorites-store.js:66](public/js/core/favorites-store.js#L66), [favorites-store.js:112](public/js/core/favorites-store.js#L112) |
| `Favorites.has` | [56](public/js/core/favorites-store.js#L56) | Whether this item is already starred, which decides the star's filled state. | [favorites-store.js:74](public/js/core/favorites-store.js#L74), [star.js:43](public/js/core/star.js#L43) |
| `Favorites.count` | [65](public/js/core/favorites-store.js#L65) | How many items are starred, for the dashboard tile. | [dashboard.js:49](public/js/pages/dashboard.js#L49), [favorites.js:142](public/js/pages/favorites.js#L142) |
| `Favorites.toggle` | [73](public/js/core/favorites-store.js#L73) | Adds or removes one entry; returns true when it is now starred | [star.js:80](public/js/core/star.js#L80) |
| `Favorites.remove` | [99](public/js/core/favorites-store.js#L99) | Removes one favourite without toggling, used by the remove button on the favourites page. | [favorites.js:44](public/js/pages/favorites.js#L44), [my-feeds.js:110](public/js/pages/my-feeds.js#L110), [entry-detail.js:105](public/js/views/entry-detail.js#L105) +1 |
| `Favorites.groups` | [111](public/js/core/favorites-store.js#L111) | The stars grouped in a fixed order, empty groups left out | [favorites.js:127](public/js/pages/favorites.js#L127) |

### `public/js/core/feeds-client.js`

> Four sources answer in four different shapes, so every one of them leaves here as the same item and the page never learns where it came from: { source, id, title, subtitle, text, image, price, tags, date, href } The six are: users and products (DummyJSON), projects and tasks (the ERP mock), tech (Hacker News) and events (example-data.com). They are public, free, rate-limited and carry no uptime promise, so each read has a short timeout, keeps its last good answer in localStorage, and hands the page a marked copy when the source cannot be reached. A cached copy is never presented as live: `stale` is set and the page says so. Nothing in this file writes: the whole feed surface is read-only.

Loaded by: [content-item.html](public/content-item.html#L58), [content.html](public/content.html#L88), [devtools.html](public/devtools.html#L58) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**FeedsClient** (class)` | [65](public/js/core/feeds-client.js#L65) | The read-only feeds: six sources (users, products, projects, tasks, tech news, events) fetched from three public mock APIs, cached, and normalised to one item shape. | [feeds-client.js:73](public/js/core/feeds-client.js#L73), [feeds-client.js:341](public/js/core/feeds-client.js#L341) |
| `readJson` | [43](public/js/core/feeds-client.js#L43) | One JSON read with its own timeout, so a slow source cannot hold a tab | [feeds-client.js:259](public/js/core/feeds-client.js#L259), [feeds-client.js:262](public/js/core/feeds-client.js#L262), [feeds-client.js:287](public/js/core/feeds-client.js#L287) |
| `FeedsClient.shared` | [72](public/js/core/feeds-client.js#L72) | The single shared feeds client, so the cache is shared by every page. | [people.js:26](public/js/core/people.js#L26), [dashboard.js:29](public/js/pages/dashboard.js#L29), [feeds.js:103](public/js/pages/feeds.js#L103) +1 |
| `FeedsClient.sources` | [82](public/js/core/feeds-client.js#L82) | The source list with its labels, icons and i18n keys. The pages read DB.FEED_SOURCES directly, so this getter is currently unused. | not called anywhere |
| `FeedsClient.staleAt` | [94](public/js/core/feeds-client.js#L94) | When the copy a tab is showing was saved, or null while it is live | [feeds.js:103](public/js/pages/feeds.js#L103) |
| `FeedsClient.load` | [103](public/js/core/feeds-client.js#L103) | One source: live when it answers, the stored copy when it does not, and a thrown error when there is neither. `force` skips the page cache and asks the source again, which is what the retry button does. | [feeds.js:132](public/js/pages/feeds.js#L132), [feeds-client.js:129](public/js/core/feeds-client.js#L129) |
| `FeedsClient.counts` | [125](public/js/core/feeds-client.js#L125) | Every source at once, for the dashboard counters: null when unavailable | [dashboard.js:29](public/js/pages/dashboard.js#L29) |
| `FeedsClient.employees` | [141](public/js/core/feeds-client.js#L141) | Employees by id, loaded once: projects and tasks both point at one | [feeds-client.js:211](public/js/core/feeds-client.js#L211), [feeds-client.js:235](public/js/core/feeds-client.js#L235) |
| `FeedsClient.#fetch` | [154](public/js/core/feeds-client.js#L154) | Dispatches one source key to the method that knows how to build it. | [feeds-client.js:107](public/js/core/feeds-client.js#L107) |
| `FeedsClient.#users` | [168](public/js/core/feeds-client.js#L168) | DummyJSON users as feed items: name, email, city, picture. | [feeds-client.js:155](public/js/core/feeds-client.js#L155) |
| `FeedsClient.#products` | [189](public/js/core/feeds-client.js#L189) | DummyJSON products as feed items: title, price, category, thumbnail. | [feeds-client.js:156](public/js/core/feeds-client.js#L156) |
| `FeedsClient.#projects` | [210](public/js/core/feeds-client.js#L210) | ERP projects as feed items, with the owner's name resolved from the employee list. | [feeds-client.js:157](public/js/core/feeds-client.js#L157) |
| `FeedsClient.#tasks` | [234](public/js/core/feeds-client.js#L234) | ERP tasks as feed items, with the assignee and the due date. | [feeds-client.js:158](public/js/core/feeds-client.js#L158) |
| `FeedsClient.#tech` | [258](public/js/core/feeds-client.js#L258) | Hacker News: the top stories, then one item each, twenty of them | [feeds-client.js:159](public/js/core/feeds-client.js#L159) |
| `FeedsClient.#events` | [286](public/js/core/feeds-client.js#L286) | example-data.com: 25 events with a venue, a start and a head count | [feeds-client.js:160](public/js/core/feeds-client.js#L160) |
| `FeedsClient.#stored` | [312](public/js/core/feeds-client.js#L312) | The last good answer for one source, with the moment it was saved | [feeds-client.js:113](public/js/core/feeds-client.js#L113) |
| `FeedsClient.#save` | [326](public/js/core/feeds-client.js#L326) | Stores one source's items and the fetch time, so the next visit can show them while it refreshes. | [feeds-client.js:110](public/js/core/feeds-client.js#L110) |
| `t` | [339](public/js/core/feeds-client.js#L339) | A local alias of the translate helper, so this file's item builders read shorter. | [account-menu.js:48](public/js/core/account-menu.js#L48), [account-menu.js:49](public/js/core/account-menu.js#L49), [account-menu.js:65](public/js/core/account-menu.js#L65) +321 |

### `public/js/core/format.js`

Loaded by: [content-item.html](public/content-item.html#L53), [content.html](public/content.html#L83), [devtools.html](public/devtools.html#L53) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `number` | [14](public/js/core/format.js#L14) | A whole number with thousands separators, en-GB. | [dashboard.js:58](public/js/pages/dashboard.js#L58), [dashboard.js:100](public/js/pages/dashboard.js#L100), [dashboard.js:109](public/js/pages/dashboard.js#L109) +5 |
| `currency` | [20](public/js/core/format.js#L20) | A price in US dollars with two decimals at most. | [format.js:69](public/js/core/format.js#L69), [entry-detail.js:146](public/js/views/entry-detail.js#L146), [entry-detail.js:177](public/js/views/entry-detail.js#L177) +1 |
| `decimal` | [28](public/js/core/format.js#L28) | A decimal with no trailing zeros, used for hours and ratings. | [format.js:69](public/js/core/format.js#L69) |
| `date` | [36](public/js/core/format.js#L36) | "2023-11-30" or an ISO stamp -> "Nov 30, 2023"; anything unreadable stays as it came | [format.js:69](public/js/core/format.js#L69), [dashboard.js:91](public/js/pages/dashboard.js#L91), [favorites.js:100](public/js/pages/favorites.js#L100) +7 |
| `hours` | [47](public/js/core/format.js#L47) | A number of hours with the unit appended, for the timesheet column. | [format.js:69](public/js/core/format.js#L69) |
| `percent` | [53](public/js/core/format.js#L53) | Part over total as a whole percentage, and zero when the total is zero. | [format.js:69](public/js/core/format.js#L69) |
| `initials` | [59](public/js/core/format.js#L59) | "Layla Mansour" -> "LM" | [format.js:69](public/js/core/format.js#L69), [pictures.js:117](public/js/core/pictures.js#L117), [team-member.js:117](public/js/pages/team-member.js#L117) +3 |

### `public/js/core/layout.js`

> Everything here builds DOM by hand with el(), so the markup stays out of the HTML files and every node is created in one place. The nav comes from core/nav.js and the account from core/account-menu.js; this file owns the frame around them and the drawer on a narrow screen.

Loaded by: [content-item.html](public/content-item.html#L77), [content.html](public/content.html#L107), [devtools.html](public/devtools.html#L77) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**Layout** (class)` | [21](public/js/core/layout.js#L21) | The shell around every page: the sidebar with its groups, the header row, the account chip and the drawer on small screens. | [account-menu.js:62](public/js/core/account-menu.js#L62), [base-page.js:37](public/js/core/base-page.js#L37), [layout.js:34](public/js/core/layout.js#L34) +3 |
| `Layout.instance` | [33](public/js/core/layout.js#L33) | The single shared layout object. | [account-menu.js:62](public/js/core/account-menu.js#L62), [base-page.js:37](public/js/core/base-page.js#L37), [layout.js:77](public/js/core/layout.js#L77) +1 |
| `Layout.mount` | [42](public/js/core/layout.js#L42) | Builds the sidebar and the header for the current page | [base-page.js:37](public/js/core/base-page.js#L37) |
| `Layout.#brand` | [61](public/js/core/layout.js#L61) | The brand block at the top of the sidebar, with the button that closes the drawer on a phone. | [layout.js:48](public/js/core/layout.js#L48) |
| `Layout.#nav` | [85](public/js/core/layout.js#L85) | The navigation itself: one group per section of core/nav.js, with the current page marked. | [layout.js:48](public/js/core/layout.js#L48) |
| `Layout.#row` | [111](public/js/core/layout.js#L111) | The header row: the page title from data-title-key, the drawer button and the account chip. | [layout.js:49](public/js/core/layout.js#L49) |
| `Layout.toggleMenu` | [142](public/js/core/layout.js#L142) | The nav drawer: a drawer below the medium breakpoint, nothing above it | [layout.js:77](public/js/core/layout.js#L77), [layout.js:123](public/js/core/layout.js#L123), [layout.js:171](public/js/core/layout.js#L171) +1 |
| `Layout.toggleAccount` | [153](public/js/core/layout.js#L153) | The account dropdown in the header, independent of the drawer | [account-menu.js:62](public/js/core/account-menu.js#L62), [layout.js:178](public/js/core/layout.js#L178), [layout.js:184](public/js/core/layout.js#L184) |
| `Layout.#bind` | [167](public/js/core/layout.js#L167) | The shell's delegated listeners: the backdrop, the drawer button, Escape, and clicks outside the account menu. | [layout.js:51](public/js/core/layout.js#L51) |

### `public/js/core/modal.js`

Loaded by: [content-item.html](public/content-item.html#L69), [content.html](public/content.html#L99), [devtools.html](public/devtools.html#L69) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**Modal** (class)` | [15](public/js/core/modal.js#L15) | One modal at a time, built from a title, a body and buttons | [modal.js:23](public/js/core/modal.js#L23), [modal.js:49](public/js/core/modal.js#L49), [modal.js:66](public/js/core/modal.js#L66) +25 |
| `Modal.open` | [22](public/js/core/modal.js#L22) | Opens the dialog, replacing any dialog already open, and returns the panel so a caller can fill it. | [devtools.js:208](public/js/pages/devtools.js#L208), [my-feeds.js:97](public/js/pages/my-feeds.js#L97), [profile.js:134](public/js/pages/profile.js#L134) +7 |
| `Modal.close` | [60](public/js/core/modal.js#L60) | Removes the dialog and its backdrop and clears the reference. | [modal.js:23](public/js/core/modal.js#L23), [modal.js:49](public/js/core/modal.js#L49), [devtools.js:213](public/js/pages/devtools.js#L213) +14 |

### `public/js/core/nav.js`

> One list, read by core/layout.js. The label is an i18n key, so the sidebar follows the language without a second dictionary.

Loaded by: [content-item.html](public/content-item.html#L75), [content.html](public/content.html#L105), [devtools.html](public/devtools.html#L75) and 13 more pages

No functions: this file is constants or data only.

### `public/js/core/people.js`

> Two sources put people in the feed: the DummyJSON users, and the ERP employees who own a project or hold a task. A person can appear in more than one section, so the rows are merged by email and each one carries the category it belongs to and the sections it was seen in.

Loaded by: [content-item.html](public/content-item.html#L59), [content.html](public/content.html#L89), [devtools.html](public/devtools.html#L59) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**People** (class)` | [20](public/js/core/people.js#L20) | One row per person across the four sources: the same human from the shop, the ERP and the task list merged by email address. | [people.js:98](public/js/core/people.js#L98), [users.js:35](public/js/pages/users.js#L35) |
| `People.all` | [25](public/js/core/people.js#L25) | [{ id, name, email, city, category, sections, image }] | [users.js:35](public/js/pages/users.js#L35) |
| `add` | [41](public/js/core/people.js#L41) | Adds one row to the merge map, or extends the existing person's section list when the email is already known. | [people.js:52](public/js/core/people.js#L52), [people.js:66](public/js/core/people.js#L66), [people.js:81](public/js/core/people.js#L81) +1 |

### `public/js/core/picker.js`

> A form offers three slots (an entry) or five (the profile). Each picture is read from the file input, checked against the image types in core/validation.js, and shrunk to a 900px side before it becomes a data URL: localStorage holds about five megabytes, and a phone photo is most of that.

Loaded by: [content-item.html](public/content-item.html#L73), [content.html](public/content.html#L103), [devtools.html](public/devtools.html#L73) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**Picker** (class)` | [72](public/js/core/picker.js#L72) | One picker: the slots, the add button and the hidden file input | [picker.js:175](public/js/core/picker.js#L175), [entry-form.js:69](public/js/views/entry-form.js#L69) |
| `loadImage` | [23](public/js/core/picker.js#L23) | Loads a data URL into an Image element, which the shrinker waits on. | [picker.js:48](public/js/core/picker.js#L48) |
| `readAsDataUrl` | [35](public/js/core/picker.js#L35) | Reads a File into a data URL, the form pictures are stored in. | [picker.js:65](public/js/core/picker.js#L65) |
| `shrink` | [47](public/js/core/picker.js#L47) | A data URL no wider or taller than MAX_SIDE, re-encoded as JPEG | [picker.js:65](public/js/core/picker.js#L65) |
| `readImageFile` | [63](public/js/core/picker.js#L63) | One file from a picker or from the profile page, ready to store | [picker.js:149](public/js/core/picker.js#L149), [picker.js:175](public/js/core/picker.js#L175), [profile.js:108](public/js/pages/profile.js#L108) |
| `Picker.constructor` | [83](public/js/core/picker.js#L83) | Takes the host element, the starting pictures and the limit, and paints the slots. | [entry-form.js:69](public/js/views/entry-form.js#L69) |
| `Picker.value` | [95](public/js/core/picker.js#L95) | A copy of the pictures currently in the picker, which the form reads on save. | [entry-form.js:95](public/js/views/entry-form.js#L95) |
| `Picker.render` | [103](public/js/core/picker.js#L103) | Paints the picture slots, the add button and the set-main and remove controls. | [picker.js:88](public/js/core/picker.js#L88), [picker.js:150](public/js/core/picker.js#L150), [picker.js:170](public/js/core/picker.js#L170) |
| `Picker.#pick` | [131](public/js/core/picker.js#L131) | Opens the file dialog through a temporarily attached input and adds the chosen picture. | [picker.js:118](public/js/core/picker.js#L118) |
| `Picker.#remove` | [168](public/js/core/picker.js#L168) | Drops one picture and repaints, promoting another to main if the main one went. | [picker.js:113](public/js/core/picker.js#L113) |

### `public/js/core/pictures.js`

> A picture is an entry on the account: { id, dataUrl, bytes, caption, primary }. The first one added becomes the main one; removing the main one promotes the next, so the header always has an avatar when there is a picture at all. Every write goes through Auth.commit().

Loaded by: [content-item.html](public/content-item.html#L61), [content.html](public/content.html#L91), [devtools.html](public/devtools.html#L61) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**Pictures** (class)` | [22](public/js/core/pictures.js#L22) | The profile pictures on the account: add, remove, set the main one, and the avatar node the header uses. | [account-menu.js:46](public/js/core/account-menu.js#L46), [account-menu.js:54](public/js/core/account-menu.js#L54), [pictures.js:44](public/js/core/pictures.js#L44) +9 |
| `Pictures.max` | [27](public/js/core/pictures.js#L27) | How many profile pictures the account may hold. | [profile.js:98](public/js/pages/profile.js#L98), [profile.js:190](public/js/pages/profile.js#L190), [profile.js:192](public/js/pages/profile.js#L192) |
| `Pictures.list` | [35](public/js/core/pictures.js#L35) | Every picture on the signed-in account. | [pictures.js:44](public/js/core/pictures.js#L44), [pictures.js:52](public/js/core/pictures.js#L52), [profile.js:162](public/js/pages/profile.js#L162) |
| `Pictures.count` | [43](public/js/core/pictures.js#L43) | How many pictures the account holds. | [pictures.js:62](public/js/core/pictures.js#L62), [pictures.js:68](public/js/core/pictures.js#L68), [profile.js:98](public/js/pages/profile.js#L98) |
| `Pictures.primary` | [51](public/js/core/pictures.js#L51) | The picture marked main, or the first one when none is marked. | [pictures.js:110](public/js/core/pictures.js#L110) |
| `Pictures.add` | [61](public/js/core/pictures.js#L61) | Adds a picture, refusing past the limit, and makes the first one main automatically. | [profile.js:109](public/js/pages/profile.js#L109) |
| `Pictures.setPrimary` | [82](public/js/core/pictures.js#L82) | Marks one picture as the main one and clears the mark on the others. | [profile.js:59](public/js/pages/profile.js#L59) |
| `Pictures.remove` | [94](public/js/core/pictures.js#L94) | Deletes one picture and promotes another to main when the deleted one was main. | [profile.js:65](public/js/pages/profile.js#L65) |
| `Pictures.avatarNode` | [109](public/js/core/pictures.js#L109) | The avatar of the header and the sidebar: a picture, or the initials | [account-menu.js:46](public/js/core/account-menu.js#L46), [account-menu.js:54](public/js/core/account-menu.js#L54), [profile.js:201](public/js/pages/profile.js#L201) +1 |

### `public/js/core/rating.js`

> One small component used by the product card and the product page, so the half-star rule lives in one place instead of being repeated in two pages.

Loaded by: [content-item.html](public/content-item.html#L71), [content.html](public/content.html#L101), [devtools.html](public/devtools.html#L71) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `node` | [20](public/js/core/rating.js#L20) | Five icons for a value out of five, with the number beside them | [star.js:63](public/js/core/star.js#L63), [star.js:64](public/js/core/star.js#L64), [utils.js:31](public/js/core/utils.js#L31) +15 |

### `public/js/core/settings.js`

> Rows per page, and one view mode for each of the three list surfaces, kept apart on purpose: the feeds can be a list while Lists stays a grid. Theme, language and the accent have their own keys; everything this app owns starts with devboard:, which is also all "delete account data" may touch.

Loaded by: [content-item.html](public/content-item.html#L66), [content.html](public/content.html#L96), [devtools.html](public/devtools.html#L66) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `Prefs.pageSize` | [32](public/js/core/settings.js#L32) | Rows per page, and 10 when nothing valid is stored | [settings.js:43](public/js/core/settings.js#L43), [feeds.js:166](public/js/pages/feeds.js#L166), [my-feeds.js:132](public/js/pages/my-feeds.js#L132) +3 |
| `Prefs.setPageSize` | [41](public/js/core/settings.js#L41) | Stores a new page size when it is one of the offered values. | [settings.js:132](public/js/pages/settings.js#L132) |
| `Prefs.view` | [52](public/js/core/settings.js#L52) | The view mode of one surface: feeds, lists or content | [settings.js:62](public/js/core/settings.js#L62), [view-switch.js:38](public/js/core/view-switch.js#L38), [view-switch.js:68](public/js/core/view-switch.js#L68) +4 |
| `Prefs.setView` | [61](public/js/core/settings.js#L61) | Stores the list/grid choice for one section, ignoring an unknown section or mode. | [view-switch.js:49](public/js/core/view-switch.js#L49), [settings.js:112](public/js/pages/settings.js#L112) |
| `Prefs.keys` | [71](public/js/core/settings.js#L71) | Every key this app owns, and nothing else in the browser | [settings.js:81](public/js/core/settings.js#L81), [devtools.js:151](public/js/pages/devtools.js#L151), [devtools.js:180](public/js/pages/devtools.js#L180) |
| `Prefs.clearAll` | [80](public/js/core/settings.js#L80) | The account, its pictures, its stars and the preferences | [devtools.js:220](public/js/pages/devtools.js#L220), [settings.js:176](public/js/pages/settings.js#L176) |
| `choices` | [91](public/js/core/settings.js#L91) | A row of buttons where exactly one is on | [settings.js:71](public/js/pages/settings.js#L71), [settings.js:82](public/js/pages/settings.js#L82), [settings.js:105](public/js/pages/settings.js#L105) +1 |
| `gatePanel` | [111](public/js/core/settings.js#L111) | The panel a visitor sees where the account-only settings would be | [base-page.js:66](public/js/core/base-page.js#L66), [settings.js:126](public/js/core/settings.js#L126), [settings.js:153](public/js/pages/settings.js#L153) |

### `public/js/core/star.js`

> The star appears on feed items, on the owner's own entries and on the detail pages. It is one component and one delegated listener, so a star always means the same thing: add or remove this item from the account's favorites.

Loaded by: [content-item.html](public/content-item.html#L74), [content.html](public/content.html#L104), [devtools.html](public/devtools.html#L74) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**Star** (class)` | [19](public/js/core/star.js#L19) | The star on every card, row and detail page: one component, one delegated listener, one meaning. | [star.js:42](public/js/core/star.js#L42), [star.js:100](public/js/core/star.js#L100), [feeds.js:49](public/js/pages/feeds.js#L49) +5 |
| `Star.target` | [24](public/js/core/star.js#L24) | The favorites entry an item maps to | [star.js:42](public/js/core/star.js#L42) |
| `Star.button` | [41](public/js/core/star.js#L41) | A star that already shows the state of its item | [entry-detail.js:174](public/js/views/entry-detail.js#L174), [item-view.js:98](public/js/views/item-view.js#L98) |
| `Star.bind` | [71](public/js/core/star.js#L71) | One listener per page root: every star inside it works, however often it is rebuilt | [feeds.js:49](public/js/pages/feeds.js#L49), [my-feeds.js:42](public/js/pages/my-feeds.js#L42), [entry-detail.js:61](public/js/views/entry-detail.js#L61) +1 |

### `public/js/core/table.js`

> A state block (empty list, failed request), the page count, and the pager used by the two pages that keep their list in the browser instead of asking the API for one page at a time.

Loaded by: [content-item.html](public/content-item.html#L70), [content.html](public/content.html#L100), [devtools.html](public/devtools.html#L70) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**Table** (class)` | [19](public/js/core/table.js#L19) | The shared table furniture: an empty/failed state block, page arithmetic, a slice of rows and the pager. | [base-page.js:74](public/js/core/base-page.js#L74), [table.js:58](public/js/core/table.js#L58), [table.js:93](public/js/core/table.js#L93) +13 |
| `Table.state` | [24](public/js/core/table.js#L24) | The block shown when a list is empty or a request failed | [base-page.js:74](public/js/core/base-page.js#L74), [item-view.js:63](public/js/views/item-view.js#L63) |
| `Table.pages` | [39](public/js/core/table.js#L39) | How many pages a total makes with a page size | [table.js:58](public/js/core/table.js#L58) |
| `Table.range` | [47](public/js/core/table.js#L47) | "Showing 1–10 of 240" for a pager label | not called anywhere |
| `Table.slice` | [57](public/js/core/table.js#L57) | One page of a list held in memory, clamped to the pages it really has | [feeds.js:166](public/js/pages/feeds.js#L166), [my-feeds.js:132](public/js/pages/my-feeds.js#L132), [users.js:85](public/js/pages/users.js#L85) +1 |
| `Table.paint` | [72](public/js/core/table.js#L72) | Paints a pager: "Page 2 of 8", and the two buttons at the ends | [feeds.js:183](public/js/pages/feeds.js#L183), [my-feeds.js:156](public/js/pages/my-feeds.js#L156), [users.js:102](public/js/pages/users.js#L102) +1 |
| `Table.onStep` | [83](public/js/core/table.js#L83) | Wires a pager's two buttons; the callback receives +1 or -1 | [feeds.js:68](public/js/pages/feeds.js#L68), [my-feeds.js:65](public/js/pages/my-feeds.js#L65), [users.js:63](public/js/pages/users.js#L63) +1 |

### `public/js/core/team-store.js`

> One key per account (devboard:team:<accountId>) holding { seeded, members[] }. A member is either active or suspended; suspending keeps the record and takes the person out of the active list, which is what "suspend" means everywhere else in this app.

Loaded by: [content-item.html](public/content-item.html#L64), [content.html](public/content.html#L94), [devtools.html](public/devtools.html#L64) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**Team** (class)` | [36](public/js/core/team-store.js#L36) | The team members stored per account: list, create, edit, suspend, restore and delete. | [team-store.js:43](public/js/core/team-store.js#L43), [team-store.js:52](public/js/core/team-store.js#L52), [team-store.js:61](public/js/core/team-store.js#L61) +25 |
| `KEY` | [20](public/js/core/team-store.js#L20) | The localStorage key an account's team is stored under. | [entries-store.js:162](public/js/core/entries-store.js#L162), [entries-store.js:204](public/js/core/entries-store.js#L204), [team-store.js:144](public/js/core/team-store.js#L144) +1 |
| `stamp` | [25](public/js/core/team-store.js#L25) | The current time as an ISO string for a new or edited member. | [entries-store.js:119](public/js/core/entries-store.js#L119), [entries-store.js:120](public/js/core/entries-store.js#L120), [team-store.js:95](public/js/core/team-store.js#L95) +5 |
| `newId` | [30](public/js/core/team-store.js#L30) | A new team member id. | [auth.js:175](public/js/core/auth.js#L175), [entries-store.js:120](public/js/core/entries-store.js#L120), [team-store.js:101](public/js/core/team-store.js#L101) |
| `Team.all` | [41](public/js/core/team-store.js#L41) | Active members, then suspended ones, each in name order | [team-store.js:52](public/js/core/team-store.js#L52), [team-store.js:61](public/js/core/team-store.js#L61), [team.js:79](public/js/pages/team.js#L79) |
| `Team.active` | [50](public/js/core/team-store.js#L50) | The members who are not suspended, for the team table and the dashboard. | [dashboard.js:47](public/js/pages/dashboard.js#L47), [team.js:206](public/js/pages/team.js#L206) |
| `Team.suspended` | [59](public/js/core/team-store.js#L59) | The suspended members, shown in their own table. | [dashboard.js:48](public/js/pages/dashboard.js#L48), [team.js:208](public/js/pages/team.js#L208) |
| `Team.count` | [73](public/js/core/team-store.js#L73) | How many members the team has. | not called anywhere |
| `Team.save` | [81](public/js/core/team-store.js#L81) | Creates when `id` is empty, updates when it is not | [team-form.js:69](public/js/views/team-form.js#L69) |
| `Team.setStatus` | [112](public/js/core/team-store.js#L112) | Suspending is reversible: the record stays, the status changes | [team-member.js:53](public/js/pages/team-member.js#L53), [team-member.js:57](public/js/pages/team-member.js#L57), [team.js:102](public/js/pages/team.js#L102) |
| `Team.remove` | [127](public/js/core/team-store.js#L127) | Deletes one member. | [team-member.js:83](public/js/pages/team-member.js#L83), [team.js:126](public/js/pages/team.js#L126) |
| `Team.#read` | [138](public/js/core/team-store.js#L138) | The first read of an account seeds the five sample members once | [team-store.js:43](public/js/core/team-store.js#L43), [team-store.js:66](public/js/core/team-store.js#L66), [team-store.js:74](public/js/core/team-store.js#L74) +3 |
| `Team.#write` | [169](public/js/core/team-store.js#L169) | Writes this account's team back to localStorage. | [team-store.js:96](public/js/core/team-store.js#L96), [team-store.js:104](public/js/core/team-store.js#L104), [team-store.js:119](public/js/core/team-store.js#L119) +2 |

### `public/js/core/theme.js`

Loaded by: [content-item.html](public/content-item.html#L67), [content.html](public/content.html#L97), [devtools.html](public/devtools.html#L67) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `Theme.current` | [29](public/js/core/theme.js#L29) | The stored theme, light when nothing valid is stored. | [theme.js:37](public/js/core/theme.js#L37), [theme.js:63](public/js/core/theme.js#L63), [settings.js:73](public/js/pages/settings.js#L73) |
| `Theme.apply` | [37](public/js/core/theme.js#L37) | Puts the theme on the document, for both this app's CSS and Bootstrap's data-bs-theme. | [layout.js:52](public/js/core/layout.js#L52), [theme.js:54](public/js/core/theme.js#L54), [theme.js:63](public/js/core/theme.js#L63) |
| `Theme.set` | [51](public/js/core/theme.js#L51) | Stores and applies a new theme. | [settings.js:79](public/js/pages/settings.js#L79) |
| `Theme.init` | [62](public/js/core/theme.js#L62) | Called by the head script before the first paint | not called anywhere |
| `Accent.current` | [79](public/js/core/theme.js#L79) | The stored accent, indigo when nothing valid is stored. | [theme.js:89](public/js/core/theme.js#L89), [theme.js:104](public/js/core/theme.js#L104), [theme.js:124](public/js/core/theme.js#L124) |
| `Accent.apply` | [89](public/js/core/theme.js#L89) | Puts the accent on the document and marks the matching swatch button as pressed. | [layout.js:53](public/js/core/layout.js#L53), [theme.js:64](public/js/core/theme.js#L64), [theme.js:106](public/js/core/theme.js#L106) |
| `Accent.set` | [102](public/js/core/theme.js#L102) | Stores and applies a new accent, ignoring an unknown key. | [theme.js:127](public/js/core/theme.js#L127) |
| `Accent.buttons` | [114](public/js/core/theme.js#L114) | One button per accent, for the settings page | [settings.js:91](public/js/pages/settings.js#L91) |

### `public/js/core/toast.js`

Loaded by: [content-item.html](public/content-item.html#L68), [content.html](public/content.html#L98), [devtools.html](public/devtools.html#L68) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**Toast** (class)` | [15](public/js/core/toast.js#L15) | Small messages in the corner; they remove themselves | [account-menu.js:112](public/js/core/account-menu.js#L112), [picker.js:153](public/js/core/picker.js#L153), [star.js:77](public/js/core/star.js#L77) +30 |
| `Toast.#mount` | [22](public/js/core/toast.js#L22) | Creates the toast host once and appends it to the document. | [toast.js:35](public/js/core/toast.js#L35) |
| `Toast.show` | [34](public/js/core/toast.js#L34) | Shows one message of the given type and removes it after a few seconds. | [toast.js:59](public/js/core/toast.js#L59), [toast.js:67](public/js/core/toast.js#L67) |
| `Toast.success` | [58](public/js/core/toast.js#L58) | A success message, the one most actions show. | [account-menu.js:112](public/js/core/account-menu.js#L112), [star.js:95](public/js/core/star.js#L95), [devtools.js:186](public/js/pages/devtools.js#L186) +21 |
| `Toast.error` | [66](public/js/core/toast.js#L66) | An error message that stays a little longer than a success. | [picker.js:153](public/js/core/picker.js#L153), [star.js:77](public/js/core/star.js#L77), [profile.js:88](public/js/pages/profile.js#L88) +2 |

### `public/js/core/utils.js`

Loaded by: [content-item.html](public/content-item.html#L52), [content.html](public/content.html#L82), [devtools.html](public/devtools.html#L52) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `qs` | [14](public/js/core/utils.js#L14) | One element, or null | [account-menu.js:118](public/js/core/account-menu.js#L118), [base-page.js:28](public/js/core/base-page.js#L28), [layout.js:43](public/js/core/layout.js#L43) +57 |
| `qsa` | [20](public/js/core/utils.js#L20) | A real array of elements, so forEach and map work everywhere | [utils.js:80](public/js/core/utils.js#L80) |
| `el` | [27](public/js/core/utils.js#L27) | Builds an element in one call: el('button', { class: 'btn', onClick }, 'Save') Props starting with 'on' become listeners, `dataset` and `attrs` are expanded, everything else is a property. | [account-menu.js:46](public/js/core/account-menu.js#L46), [account-menu.js:47](public/js/core/account-menu.js#L47), [account-menu.js:48](public/js/core/account-menu.js#L48) +521 |
| `clearNode` | [53](public/js/core/utils.js#L53) | Empties a node and returns it, so a repaint reads clearNode(host).append(...). | [account-menu.js:45](public/js/core/account-menu.js#L45), [account-menu.js:55](public/js/core/account-menu.js#L55), [base-page.js:66](public/js/core/base-page.js#L66) +24 |
| `debounce` | [62](public/js/core/utils.js#L62) | Waits until the user stops typing | [utils.js:80](public/js/core/utils.js#L80), [feeds.js:61](public/js/pages/feeds.js#L61), [my-feeds.js:48](public/js/pages/my-feeds.js#L48) +3 |
| `escapeHtml` | [76](public/js/core/utils.js#L76) | Escapes text that is put into an HTML string rather than built as a node. | [utils.js:80](public/js/core/utils.js#L80) |

### `public/js/core/validation.js`

> Every pattern lives here, so the sign-in form, the registration form, the profile form, the entry form and the picture picker share one RegExp each instead of repeating them.

Loaded by: [content-item.html](public/content-item.html#L54), [content.html](public/content.html#L84), [devtools.html](public/devtools.html#L54) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `Validation.isEmail` | [32](public/js/core/validation.js#L32) | Whether a string looks like an email address. | [register.js:92](public/js/pages/register.js#L92), [team-form.js:67](public/js/views/team-form.js#L67) |
| `Validation.isLongEnough` | [37](public/js/core/validation.js#L37) | Whether a trimmed string reaches the minimum length, two characters by default. | [register.js:91](public/js/pages/register.js#L91), [entry-form.js:109](public/js/views/entry-form.js#L109), [team-form.js:65](public/js/views/team-form.js#L65) +1 |
| `Validation.isPassword` | [42](public/js/core/validation.js#L42) | Whether a password has eight characters, at least one letter and at least one digit. | [register.js:93](public/js/pages/register.js#L93) |
| `Validation.isImageType` | [47](public/js/core/validation.js#L47) | Whether a file type is one of the three image types the picker accepts. | [picker.js:64](public/js/core/picker.js#L64) |
| `Validation.isPrice` | [52](public/js/core/validation.js#L52) | Whether a string is a price: digits with at most two decimals. | [entry-form.js:110](public/js/views/entry-form.js#L110) |
| `Validation.isInteger` | [57](public/js/core/validation.js#L57) | Whether a string is a whole number. | not called anywhere |
| `Validation.isUrl` | [62](public/js/core/validation.js#L62) | Whether a string is an http or https URL with a dotted host. | [entry-form.js:113](public/js/views/entry-form.js#L113) |

### `public/js/core/view-switch.js`

> One component for the three buttons, and one place that remembers the choice: the feeds, Lists and Content each keep their own mode, so switching the feeds to a list does not turn the Lists page into one.

Loaded by: [content-item.html](public/content-item.html#L72), [content.html](public/content.html#L102), [devtools.html](public/devtools.html#L72) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**ViewSwitch** (class)` | [25](public/js/core/view-switch.js#L25) | The list/grid switch above a collection, wired to the per-section preference. | [view-switch.js:72](public/js/core/view-switch.js#L72), [feeds.js:40](public/js/pages/feeds.js#L40), [my-feeds.js:33](public/js/pages/my-feeds.js#L33) +1 |
| `ViewSwitch.mount` | [30](public/js/core/view-switch.js#L30) | Fills `host` with the three buttons and reports every change | [feeds.js:40](public/js/pages/feeds.js#L40), [my-feeds.js:33](public/js/pages/my-feeds.js#L33), [entry-page.js:47](public/js/views/entry-page.js#L47) |
| `render` | [37](public/js/core/view-switch.js#L37) | Paints the switch buttons into the host and marks the current mode; called again whenever the mode changes. | [picker.js:103](public/js/core/picker.js#L103), [view-switch.js:50](public/js/core/view-switch.js#L50), [view-switch.js:59](public/js/core/view-switch.js#L59) +15 |
| `ViewSwitch.mode` | [67](public/js/core/view-switch.js#L67) | The current mode for one section, read from the preferences. | not called anywhere |

### `public/js/i18n/en.js`

> Only the keys the pages use. {name} slots are filled by t().

Loaded by: [content-item.html](public/content-item.html#L49), [content.html](public/content.html#L79), [devtools.html](public/devtools.html#L49) and 13 more pages

No functions: this file is constants or data only.

### `public/js/i18n/fr.js`

> Les mêmes clés que en.js, une par une. Les {slots} sont remplis par t().

Loaded by: [content-item.html](public/content-item.html#L50), [content.html](public/content.html#L80), [devtools.html](public/devtools.html#L50) and 13 more pages

No functions: this file is constants or data only.

### `public/js/i18n/i18n.js`

> The two dictionaries are plain objects in en.js and fr.js. Static text in the HTML carries data-i18n="key"; text built in JavaScript calls t('key'). Switching the language saves the choice and reloads the page, so every string is rebuilt once instead of being patched in twenty places.

Loaded by: [content-item.html](public/content-item.html#L51), [content.html](public/content.html#L81), [devtools.html](public/devtools.html#L51) and 13 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `t` | [24](public/js/i18n/i18n.js#L24) | One key, in the current language, then English, then the key itself | [account-menu.js:48](public/js/core/account-menu.js#L48), [account-menu.js:49](public/js/core/account-menu.js#L49), [account-menu.js:65](public/js/core/account-menu.js#L65) +322 |
| `apply` | [34](public/js/i18n/i18n.js#L34) | Fills every tagged node under `root` | [theme.js:37](public/js/core/theme.js#L37), [theme.js:89](public/js/core/theme.js#L89), [i18n.js:51](public/js/i18n/i18n.js#L51) |
| `I18n.lang` | [46](public/js/i18n/i18n.js#L46) | The language in use right now, en or fr. | [settings.js:84](public/js/pages/settings.js#L84) |
| `I18n.setLang` | [57](public/js/i18n/i18n.js#L57) | Saves the choice and rebuilds the page in that language | [settings.js:87](public/js/pages/settings.js#L87) |

### `public/js/pages/content-item.js`

> The detail page of a Content entry: gallery, title, category, the body, the two optional fields, and the edit and delete actions. The behaviour is in js/views/entry-detail.js, which Lists shares.

Loaded by: [content-item.html](public/content-item.html#L82)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**ContentItemPage** (class)` | [18](public/js/pages/content-item.js#L18) | The detail page of one Content entry. Two lines: the collection and the page to go back to. | [content-item.js:28](public/js/pages/content-item.js#L28) |
| `ContentItemPage.constructor` | [23](public/js/pages/content-item.js#L23) | Tells the shared detail page it is showing Content and that its back link is content.html. | [content-item.js:28](public/js/pages/content-item.js#L28) |

### `public/js/pages/content.js`

> Seven kinds (post, article, job, announcement, opportunity, event, news) over the same unified form Lists uses. The behaviour is in js/views/entry-page.js; this file says which collection and detail page.

Loaded by: [content.html](public/content.html#L112)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**ContentPage** (class)` | [19](public/js/pages/content.js#L19) | The Content category page. The behaviour lives in views/entry-page.js; this file only says which collection and detail page. | [content.js:29](public/js/pages/content.js#L29) |
| `ContentPage.constructor` | [24](public/js/pages/content.js#L24) | Tells the shared entry page it is showing Content and that its detail page is content-item.html. | [content.js:29](public/js/pages/content.js#L29) |

### `public/js/pages/dashboard.js`

> The feed counts come from the six sources (four API reads and the bundled seed); everything else is counted from the local stores. Nothing is a hero card: the primary box is the same height as two of the small ones, so the page reads as a board rather than one big number.

Loaded by: [index.html](public/index.html#L79)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**DashboardPage** (class)` | [23](public/js/pages/dashboard.js#L23) | The home page: the counts of the six feeds plus the owner's own entries, the favourites and the team, and the newest entries. | [dashboard.js:132](public/js/pages/dashboard.js#L132) |
| `DashboardPage.mount` | [28](public/js/pages/dashboard.js#L28) | Reads every count once, in parallel, then paints the page. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `DashboardPage.render` | [37](public/js/pages/dashboard.js#L37) | Paints the stat tiles, the recent entries and the shortcut cards. | [dashboard.js:30](public/js/pages/dashboard.js#L30) |
| `stat` | [65](public/js/pages/dashboard.js#L65) | One dashboard tile: icon, label, the big number and a line of context, linked when it has an href. | [dashboard.js:115](public/js/pages/dashboard.js#L115), [dashboard.js:116](public/js/pages/dashboard.js#L116), [dashboard.js:117](public/js/pages/dashboard.js#L117) +1 |
| `hrefOf` | [76](public/js/pages/dashboard.js#L76) | The page an entry row links to, from its collection and id. | [dashboard.js:89](public/js/pages/dashboard.js#L89) |

### `public/js/pages/devtools.js`

> Two gates, and neither is security: the page needs an account like the others, and the panel behind it needs an explicit unlock that lasts for the tab. Everything runs in the browser, so anyone who wants in can open the console and take the panel apart. The page says so, plainly.

Loaded by: [devtools.html](public/devtools.html#L79)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**DevtoolsPage** (class)` | [25](public/js/pages/devtools.js#L25) | The styleguide and developer tools page: the components, the storage view, the export and the reset, behind a lock. | [devtools.js:229](public/js/pages/devtools.js#L229) |
| `DevtoolsPage.mount` | [30](public/js/pages/devtools.js#L30) | Paints the page, locked or unlocked according to the session flag. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `DevtoolsPage.bind` | [38](public/js/pages/devtools.js#L38) | The unlock form, the export, reset and clear buttons, all through one delegated listener. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `DevtoolsPage.unlocked` | [61](public/js/pages/devtools.js#L61) | Whether the tools were unlocked in this tab; sessionStorage, so closing the tab locks them again. | not called anywhere |
| `DevtoolsPage.render` | [69](public/js/pages/devtools.js#L69) | Paints the locked panel or the full styleguide, depending on the lock. | [devtools.js:31](public/js/pages/devtools.js#L31), [devtools.js:43](public/js/pages/devtools.js#L43), [devtools.js:46](public/js/pages/devtools.js#L46) |
| `DevtoolsPage.#lock` | [82](public/js/pages/devtools.js#L82) | The second step: signed in is not the same as here on purpose | [devtools.js:74](public/js/pages/devtools.js#L74) |
| `DevtoolsPage.#block` | [96](public/js/pages/devtools.js#L96) | One titled section of the styleguide with its children. | [devtools.js:112](public/js/pages/devtools.js#L112), [devtools.js:119](public/js/pages/devtools.js#L119), [devtools.js:124](public/js/pages/devtools.js#L124) +2 |
| `DevtoolsPage.#tools` | [106](public/js/pages/devtools.js#L106) | The buttons, badges, icons, accents and form controls sections of the styleguide. | [devtools.js:74](public/js/pages/devtools.js#L74) |
| `DevtoolsPage.#utilities` | [150](public/js/pages/devtools.js#L150) | The storage section: every key this app owns and what it holds. | [devtools.js:142](public/js/pages/devtools.js#L142) |
| `DevtoolsPage.#export` | [178](public/js/pages/devtools.js#L178) | A JSON file of every key this app owns, downloaded from the browser | [devtools.js:48](public/js/pages/devtools.js#L48) |
| `DevtoolsPage.#reset` | [193](public/js/pages/devtools.js#L193) | Puts the sample data back for this account: entries and team only | [devtools.js:50](public/js/pages/devtools.js#L50) |
| `DevtoolsPage.#clear` | [207](public/js/pages/devtools.js#L207) | Removes every key this app owns after a confirmation dialog. | [devtools.js:52](public/js/pages/devtools.js#L52) |

### `public/js/pages/favorites.js`

> One list on the account, two kinds of star: a read-only feed item and an entry the owner made. The page groups them by source, and removing a star here removes it everywhere, because there is only one list.

Loaded by: [favorites.html](public/favorites.html#L79)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**FavoritesPage** (class)` | [26](public/js/pages/favorites.js#L26) | The favourites page: the starred items grouped by where they came from. | [favorites.js:149](public/js/pages/favorites.js#L149) |
| `FavoritesPage.mount` | [31](public/js/pages/favorites.js#L31) | Paints the page. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `FavoritesPage.bind` | [39](public/js/pages/favorites.js#L39) | The remove button on every row, through one delegated listener. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `FavoritesPage.#title` | [58](public/js/pages/favorites.js#L58) | The heading of one group: the feed's name, or the collection's name for an entry. | not called anywhere |
| `FavoritesPage.#icon` | [69](public/js/pages/favorites.js#L69) | The icon of one group. | [favorites.js:94](public/js/pages/favorites.js#L94), [favorites.js:116](public/js/pages/favorites.js#L116) |
| `FavoritesPage.#picture` | [79](public/js/pages/favorites.js#L79) | The picture of a starred row. A feed item stored its one picture with the star; an entry stores its pictures in the entries store, so a star added before the entry's cover was kept still shows the right picture. | [favorites.js:90](public/js/pages/favorites.js#L90) |
| `FavoritesPage.#row` | [89](public/js/pages/favorites.js#L89) | One favourite row: picture, title, note and the remove button. | [favorites.js:119](public/js/pages/favorites.js#L119) |
| `FavoritesPage.#group` | [113](public/js/pages/favorites.js#L113) | One group card holding its rows. | [favorites.js:136](public/js/pages/favorites.js#L136) |
| `FavoritesPage.render` | [126](public/js/pages/favorites.js#L126) | Paints every group, or the empty state when nothing is starred. | [favorites.js:32](public/js/pages/favorites.js#L32), [favorites.js:50](public/js/pages/favorites.js#L50) |

### `public/js/pages/feeds.js`

> Four sources answer over HTTP and two come from the bundled seed. The page only reads: there is no add, no edit and no delete on this surface, and the note under the tabs says where the data of the current tab comes from.

Loaded by: [feeds.html](public/feeds.html#L107)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**FeedsPage** (class)` | [22](public/js/pages/feeds.js#L22) | The read-only feeds page: one tab per source, the items of the chosen source, a search and a pager. | [feeds.js:188](public/js/pages/feeds.js#L188) |
| `FeedsPage.mount` | [32](public/js/pages/feeds.js#L32) | Picks the source from ?source= when it is valid, paints the tabs and the note, then loads. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `FeedsPage.bind` | [48](public/js/pages/feeds.js#L48) | The stars, the tab clicks, the search box and the pager. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `FeedsPage.renderTabs` | [78](public/js/pages/feeds.js#L78) | Paints the source tabs and marks the chosen one. | [feeds.js:38](public/js/pages/feeds.js#L38), [feeds.js:56](public/js/pages/feeds.js#L56) |
| `FeedsPage.paintNote` | [99](public/js/pages/feeds.js#L99) | Where the tab's data comes from, and whether what is on screen is live. A copy that came from the cache says when it was saved, and offers the one action that makes sense: ask the source again. | [feeds.js:91](public/js/pages/feeds.js#L91), [feeds.js:146](public/js/pages/feeds.js#L146), [feeds.js:184](public/js/pages/feeds.js#L184) |
| `FeedsPage.load` | [124](public/js/pages/feeds.js#L124) | Loads the chosen source, showing a skeleton while it waits and an error block with a retry when it fails. | [feeds.js:41](public/js/pages/feeds.js#L41), [feeds.js:57](public/js/pages/feeds.js#L57), [feeds.js:114](public/js/pages/feeds.js#L114) +1 |
| `FeedsPage.#visible` | [154](public/js/pages/feeds.js#L154) | Search and paging happen in the browser: the source is already loaded | [feeds.js:166](public/js/pages/feeds.js#L166) |
| `FeedsPage.render` | [165](public/js/pages/feeds.js#L165) | Paints one page of items and the pager. | [feeds.js:40](public/js/pages/feeds.js#L40), [feeds.js:64](public/js/pages/feeds.js#L64), [feeds.js:70](public/js/pages/feeds.js#L70) +1 |

### `public/js/pages/list-item.js`

> The detail page of a Lists entry: gallery, title, category, price, description, the two optional fields, and the edit and delete actions. The behaviour is in js/views/entry-detail.js, which Content shares.

Loaded by: [list-item.html](public/list-item.html#L82)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**ListItemPage** (class)` | [18](public/js/pages/list-item.js#L18) | The detail page of one Lists entry. | [list-item.js:28](public/js/pages/list-item.js#L28) |
| `ListItemPage.constructor` | [23](public/js/pages/list-item.js#L23) | Tells the shared detail page it is showing Lists and that its back link is lists.html. | [list-item.js:28](public/js/pages/list-item.js#L28) |

### `public/js/pages/lists.js`

> Six kinds (product, service, project, ad, freelance work, digital product) over one unified create/edit form. All the behaviour lives in js/views/entry-page.js, which Content shares; this file says which collection and which detail page.

Loaded by: [lists.html](public/lists.html#L112)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**ListsPage** (class)` | [20](public/js/pages/lists.js#L20) | The Lists category page. The behaviour lives in views/entry-page.js; this file only says which collection and detail page. | [lists.js:30](public/js/pages/lists.js#L30) |
| `ListsPage.constructor` | [25](public/js/pages/lists.js#L25) | Tells the shared entry page it is showing Lists and that its detail page is list-item.html. | [lists.js:30](public/js/pages/lists.js#L30) |

### `public/js/pages/login.js`

> The form is validated twice: the browser's own checks first, then Auth, which owns the RegExp for the email and the minimum password length. The page a visitor came from is carried in ?next= and used after the sign-in.

Loaded by: [login.html](public/login.html#L79)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**LoginPage** (class)` | [19](public/js/pages/login.js#L19) | Sign in and create an account, in one page with two tabs. | [login.js:143](public/js/pages/login.js#L143) |
| `LoginPage.mount` | [26](public/js/pages/login.js#L26) | Picks the tab from ?tab=signup, then paints the form. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `LoginPage.bind` | [36](public/js/pages/login.js#L36) | The tab clicks and the form submit, both delegated because the form is rebuilt when the tab changes. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `LoginPage.render` | [58](public/js/pages/login.js#L58) | Paints the tabs, the fields for the chosen mode and the error slot. | [login.js:29](public/js/pages/login.js#L29), [login.js:44](public/js/pages/login.js#L44) |
| `LoginPage.submit` | [120](public/js/pages/login.js#L120) | Validates the form, signs in or registers, and returns the visitor to where they came from. | [login.js:50](public/js/pages/login.js#L50) |

### `public/js/pages/my-feeds.js`

> The other half of Feeds: what the owner posts themselves, in the same shape as a feed item so the two read alike, with add, edit and delete. Entries live in the account's own store (core/entries-store.js, collection 'mine').

Loaded by: [my-feeds.html](public/my-feeds.html#L110)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**MyFeedsPage** (class)` | [22](public/js/pages/my-feeds.js#L22) | The owner's own feed items: the entries they wrote by hand, in the same card view as the read-only feeds. | [my-feeds.js:160](public/js/pages/my-feeds.js#L160) |
| `MyFeedsPage.mount` | [30](public/js/pages/my-feeds.js#L30) | Sets up the item host and the view switch, then paints. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `MyFeedsPage.bind` | [41](public/js/pages/my-feeds.js#L41) | The stars, the create button, the search box and the pager. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `MyFeedsPage.#create` | [75](public/js/pages/my-feeds.js#L75) | Opens the entry form for a new My Feeds item and repaints after it is saved. | [my-feeds.js:45](public/js/pages/my-feeds.js#L45), [my-feeds.js:149](public/js/pages/my-feeds.js#L149) |
| `MyFeedsPage.#edit` | [84](public/js/pages/my-feeds.js#L84) | Opens the entry form for one item and repaints after it is saved. | [my-feeds.js:58](public/js/pages/my-feeds.js#L58) |
| `MyFeedsPage.#remove` | [94](public/js/pages/my-feeds.js#L94) | Confirms, then deletes one item and repaints. | [my-feeds.js:60](public/js/pages/my-feeds.js#L60) |
| `MyFeedsPage.render` | [124](public/js/pages/my-feeds.js#L124) | Paints one page of the owner's items, filtered by the search box, plus the pager. | [my-feeds.js:33](public/js/pages/my-feeds.js#L33), [my-feeds.js:34](public/js/pages/my-feeds.js#L34), [my-feeds.js:51](public/js/pages/my-feeds.js#L51) +4 |

### `public/js/pages/profile.js`

> Personal data is four fields on the account; the pictures are the account's own list, five at most, exactly one of them the main one (the avatar in the header). Both write through the account, so the header follows a save.

Loaded by: [profile.html](public/profile.html#L79)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**ProfilePage** (class)` | [39](public/js/pages/profile.js#L39) | The profile page: the read-only summary of the account and the editor, with the pictures and the danger zone. | [profile.js:300](public/js/pages/profile.js#L300) |
| `profileFields` | [21](public/js/pages/profile.js#L21) | The read-only rows of the summary: which account field each one shows and its label. | [profile.js:32](public/js/pages/profile.js#L32), [profile.js:225](public/js/pages/profile.js#L225) |
| `editableFields` | [32](public/js/pages/profile.js#L32) | The fields the editor offers, with their input type and label. Email is deliberately not among them. | [profile.js:82](public/js/pages/profile.js#L82), [profile.js:242](public/js/pages/profile.js#L242) |
| `ProfilePage.mount` | [44](public/js/pages/profile.js#L44) | Paints the page. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `ProfilePage.bind` | [52](public/js/pages/profile.js#L52) | Every button on the page: edit, cancel, save, add picture, set main, remove, sign out, delete account. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `ProfilePage.#addPicture` | [97](public/js/pages/profile.js#L97) | Opens the file dialog, shrinks the picture and adds it to the account, refusing past the limit. | [profile.js:69](public/js/pages/profile.js#L69) |
| `ProfilePage.#signOut` | [123](public/js/pages/profile.js#L123) | Signs out and says so. | [profile.js:70](public/js/pages/profile.js#L70) |
| `ProfilePage.#deleteAccount` | [133](public/js/pages/profile.js#L133) | Confirms, then deletes the account and returns to the sign-in page. | [profile.js:71](public/js/pages/profile.js#L71) |
| `ProfilePage.#pictures` | [161](public/js/pages/profile.js#L161) | The picture grid: every picture with its set-main and remove controls. | [profile.js:212](public/js/pages/profile.js#L212), [profile.js:287](public/js/pages/profile.js#L287) |
| `ProfilePage.#refreshIdentity` | [199](public/js/pages/profile.js#L199) | Repaints the name, the avatar and the header chip after the account changed. | [profile.js:84](public/js/pages/profile.js#L84), [profile.js:211](public/js/pages/profile.js#L211) |
| `ProfilePage.#refreshPictures` | [209](public/js/pages/profile.js#L209) | Repaints the picture grid and everything that shows a picture. | [profile.js:60](public/js/pages/profile.js#L60), [profile.js:66](public/js/pages/profile.js#L66), [profile.js:110](public/js/pages/profile.js#L110) |
| `ProfilePage.#summary` | [219](public/js/pages/profile.js#L219) | The read-only card: avatar, name, email and the field rows. | [profile.js:260](public/js/pages/profile.js#L260) |
| `ProfilePage.#editor` | [236](public/js/pages/profile.js#L236) | The edit card: the fields, the picture controls and save / cancel. | [profile.js:260](public/js/pages/profile.js#L260) |
| `ProfilePage.#showDetails` | [257](public/js/pages/profile.js#L257) | Switches between the summary and the editor, keeping an unsaved draft and moving keyboard focus to where it belongs. | [profile.js:55](public/js/pages/profile.js#L55), [profile.js:56](public/js/pages/profile.js#L56), [profile.js:85](public/js/pages/profile.js#L85) +1 |
| `ProfilePage.render` | [268](public/js/pages/profile.js#L268) | Paints the page: the summary or the editor, the pictures, the sign-out button and the danger zone. | [profile.js:45](public/js/pages/profile.js#L45) |

### `public/js/pages/register.js`

> Name, email, password and the confirmation, each checked against the shared RegExp before the account is created. On success the visitor is signed in and lands straight in the app, on the page that asked for an account when there was one.

Loaded by: [register.html](public/register.html#L79)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**RegisterPage** (class)` | [22](public/js/pages/register.js#L22) | The create-account page, kept as its own page so a link can point at it directly. | [register.js:125](public/js/pages/register.js#L125) |
| `RegisterPage.mount` | [27](public/js/pages/register.js#L27) | Paints the page. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `RegisterPage.bind` | [35](public/js/pages/register.js#L35) | The form submit, delegated so the rebuilt form keeps working. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `RegisterPage.render` | [47](public/js/pages/register.js#L47) | Paints the form: name, email, password, confirm and the error slot. | [register.js:28](public/js/pages/register.js#L28) |
| `field` | [52](public/js/pages/register.js#L52) | One labelled field of the registration form. | [register.js:55](public/js/pages/register.js#L55), [register.js:58](public/js/pages/register.js#L58), [register.js:61](public/js/pages/register.js#L61) +10 |
| `RegisterPage.submit` | [86](public/js/pages/register.js#L86) | The same rules the account applies, checked before anything is saved | [register.js:39](public/js/pages/register.js#L39) |
| `RegisterPage.fail` | [103](public/js/pages/register.js#L103) | Shows one error under the form, translated. | [register.js:91](public/js/pages/register.js#L91), [register.js:92](public/js/pages/register.js#L92), [register.js:93](public/js/pages/register.js#L93) +1 |
| `RegisterPage.create` | [112](public/js/pages/register.js#L112) | Creates the account, then returns the visitor to where they came from; a failure goes back to fail(). | [register.js:96](public/js/pages/register.js#L96) |

### `public/js/pages/settings.js`

> Theme, language, the accent and the three view modes are free for a visitor. Rows per page and "delete account data" only make sense with an account, so those two give way to the same gate panel the pages use.

Loaded by: [settings.html](public/settings.html#L167)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**SettingsPage** (class)` | [27](public/js/pages/settings.js#L27) | The settings page: theme, language, accent, page size, the view per section, and the account actions. | [settings.js:186](public/js/pages/settings.js#L186) |
| `SettingsPage.mount` | [32](public/js/pages/settings.js#L32) | Paints the page. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `SettingsPage.bind` | [40](public/js/pages/settings.js#L40) | The sign-out and delete-data buttons. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `SettingsPage.#signOut` | [54](public/js/pages/settings.js#L54) | The last row of the page: it ends the session and leaves for the form | [settings.js:47](public/js/pages/settings.js#L47) |
| `SettingsPage.render` | [64](public/js/pages/settings.js#L64) | Paints every control group: theme, language, accent, page size, the view choices and the account rows. | [settings.js:33](public/js/pages/settings.js#L33) |
| `host` | [69](public/js/pages/settings.js#L69) | The element one named setting control is painted into. | [account-menu.js:29](public/js/core/account-menu.js#L29), [account-menu.js:31](public/js/core/account-menu.js#L31), [picker.js:84](public/js/core/picker.js#L84) +18 |
| `SettingsPage.#viewChoices` | [103](public/js/pages/settings.js#L103) | One row of three buttons, redrawn in place after a pick | [settings.js:93](public/js/pages/settings.js#L93), [settings.js:114](public/js/pages/settings.js#L114) |
| `SettingsPage.#rows` | [123](public/js/pages/settings.js#L123) | Rows per page: the pages read the value when they load | [settings.js:95](public/js/pages/settings.js#L95) |
| `SettingsPage.#gate` | [147](public/js/pages/settings.js#L147) | A visitor keeps theme, language, the accent and the view modes | [settings.js:96](public/js/pages/settings.js#L96) |
| `SettingsPage.#confirmDelete` | [163](public/js/pages/settings.js#L163) | Two steps: the modal first, then the keys. Only devboard:* is touched. | [settings.js:43](public/js/pages/settings.js#L43) |

### `public/js/pages/team-member.js`

> The record behind a row of the team table: the role, the department, the contact details and the status, with the same four actions the table offers so a detail page is a place to work, not only to look.

Loaded by: [team-member.html](public/team-member.html#L80)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**TeamMemberPage** (class)` | [21](public/js/pages/team-member.js#L21) | One team member: their details, their tasks, and the edit, suspend and delete actions. | [team-member.js:137](public/js/pages/team-member.js#L137) |
| `TeamMemberPage.mount` | [26](public/js/pages/team-member.js#L26) | Reads the member id from the query string and paints, or shows a not-found state. | [team-member.js:51](public/js/pages/team-member.js#L51), [team-member.js:55](public/js/pages/team-member.js#L55), [team-member.js:59](public/js/pages/team-member.js#L59) +1 |
| `TeamMemberPage.bind` | [46](public/js/pages/team-member.js#L46) | Edit, suspend or restore, and delete, through one delegated listener. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `TeamMemberPage.#remove` | [70](public/js/pages/team-member.js#L70) | Confirms, then deletes the member and returns to the team page. | [team-member.js:61](public/js/pages/team-member.js#L61) |
| `TeamMemberPage.render` | [96](public/js/pages/team-member.js#L96) | Paints the member card, their tasks and their status. | [team-member.js:39](public/js/pages/team-member.js#L39) |

### `public/js/pages/team.js`

> The table holds the active members only. A suspended member keeps their record and moves to the block underneath, marked as suspended, with the two actions that matter there: put them back, or remove them.

Loaded by: [team.html](public/team.html#L80)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**TeamPage** (class)` | [22](public/js/pages/team.js#L22) | The team page: the active members in one table, the suspended ones in another, with search and department filter. | [team.js:240](public/js/pages/team.js#L240) |
| `TeamPage.mount` | [30](public/js/pages/team.js#L30) | Fills the department filter, then paints. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `TeamPage.bind` | [38](public/js/pages/team.js#L38) | The add button, the search box, the department filter and every row action. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `TeamPage.departments` | [75](public/js/pages/team.js#L75) | The department filter, built from the team itself | [team.js:236](public/js/pages/team.js#L236) |
| `TeamPage.#edit` | [91](public/js/pages/team.js#L91) | Opens the member form and repaints after it is saved. | [team.js:60](public/js/pages/team.js#L60) |
| `TeamPage.#status` | [101](public/js/pages/team.js#L101) | Suspends or restores one member and repaints. | [team.js:62](public/js/pages/team.js#L62), [team.js:64](public/js/pages/team.js#L64) |
| `TeamPage.#remove` | [111](public/js/pages/team.js#L111) | Confirms, then deletes one member and repaints. | [team.js:66](public/js/pages/team.js#L66) |
| `TeamPage.#matches` | [140](public/js/pages/team.js#L140) | Whether a member passes the current search text and department filter. | [team.js:206](public/js/pages/team.js#L206), [team.js:208](public/js/pages/team.js#L208) |
| `TeamPage.#row` | [150](public/js/pages/team.js#L150) | One member row with its action buttons. | [team.js:197](public/js/pages/team.js#L197) |
| `TeamPage.#table` | [185](public/js/pages/team.js#L185) | One of the two tables, with its column heads and rows. | [team.js:224](public/js/pages/team.js#L224), [team.js:232](public/js/pages/team.js#L232) |
| `TeamPage.render` | [204](public/js/pages/team.js#L204) | Paints both tables, filtered, or the empty state. | [team.js:31](public/js/pages/team.js#L31), [team.js:42](public/js/pages/team.js#L42), [team.js:48](public/js/pages/team.js#L48) +4 |

### `public/js/pages/users.js`

> Two sources put people in the feed: the DummyJSON users, and the ERP employees who own a project or hold a task. The table says, for every person, the category they belong to and the sections they were seen in.

Loaded by: [users.html](public/users.html#L116)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**UsersPage** (class)` | [24](public/js/pages/users.js#L24) | The users page: every person from the four feeds merged by email, searchable, with an expandable detail row. | [users.js:160](public/js/pages/users.js#L160) |
| `UsersPage.mount` | [34](public/js/pages/users.js#L34) | Loads the merged people list, then paints. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `UsersPage.bind` | [43](public/js/pages/users.js#L43) | The search box and the pager, plus opening and closing a person's row. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `UsersPage.#visible` | [73](public/js/pages/users.js#L73) | The people matching the search text, across name, email, city and section. | [users.js:85](public/js/pages/users.js#L85) |
| `UsersPage.render` | [84](public/js/pages/users.js#L84) | Paints one page of people and the pager. | [users.js:36](public/js/pages/users.js#L36), [users.js:48](public/js/pages/users.js#L48), [users.js:59](public/js/pages/users.js#L59) +1 |
| `UsersPage.row` | [109](public/js/pages/users.js#L109) | One person's row, with the expand control. | [users.js:95](public/js/pages/users.js#L95) |
| `UsersPage.panel` | [139](public/js/pages/users.js#L139) | The row under the table row: where this person was seen, and what else we know | [users.js:96](public/js/pages/users.js#L96) |

### `public/js/views/entry-detail.js`

> One entry by id, read from the account's own store: the gallery of up to three pictures, the title, the category, the price when the surface has one, the description and the two optional fields. Edit and delete live here as well, so a detail page is a real page and not a dead end.

Loaded by: [content-item.html](public/content-item.html#L81), [list-item.html](public/list-item.html#L81)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**EntryDetailPage** (class)` | [23](public/js/views/entry-detail.js#L23) | The detail page Lists and Content share: one entry with its pictures, its facts and its actions. | [entry-detail.js:191](public/js/views/entry-detail.js#L191) |
| `EntryDetailPage.constructor` | [28](public/js/views/entry-detail.js#L28) | Takes the collection and the list page to go back to. | [content-item.js:24](public/js/pages/content-item.js#L24), [list-item.js:24](public/js/pages/list-item.js#L24) |
| `EntryDetailPage.mount` | [38](public/js/views/entry-detail.js#L38) | Reads the entry id from the query string, finds the entry and paints it, or shows a not-found state. | [entry-detail.js:84](public/js/views/entry-detail.js#L84), [base-page.js:41](public/js/core/base-page.js#L41) |
| `EntryDetailPage.bind` | [60](public/js/views/entry-detail.js#L60) | The stars, the edit and delete buttons and the gallery. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `EntryDetailPage.#edit` | [82](public/js/views/entry-detail.js#L82) | Opens the entry form for this entry and repaints after it is saved. | [entry-detail.js:73](public/js/views/entry-detail.js#L73) |
| `EntryDetailPage.#remove` | [91](public/js/views/entry-detail.js#L91) | Confirms, then deletes the entry and returns to the list page. | [entry-detail.js:74](public/js/views/entry-detail.js#L74) |
| `EntryDetailPage.#gallery` | [118](public/js/views/entry-detail.js#L118) | The picture gallery, with the main picture first. | [entry-detail.js:169](public/js/views/entry-detail.js#L169) |
| `EntryDetailPage.#facts` | [143](public/js/views/entry-detail.js#L143) | The fact rows under the title: category, date, price and the rest of the entry's own fields. | [entry-detail.js:179](public/js/views/entry-detail.js#L179) |
| `EntryDetailPage.render` | [163](public/js/views/entry-detail.js#L163) | Paints the whole detail page. | [entry-detail.js:53](public/js/views/entry-detail.js#L53) |

### `public/js/views/entry-form.js`

> owner's own feed The three surfaces collect almost the same fields, so they share this form and differ only in the list of fields and in the kinds the category offers, both read from core/entries-store.js. One form means one validation, one picture picker and one save path instead of three that drift apart.

Loaded by: [content-item.html](public/content-item.html#L80), [content.html](public/content.html#L110), [list-item.html](public/list-item.html#L80) and 2 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**EntryForm** (class)` | [38](public/js/views/entry-form.js#L38) | The create and edit form for Lists, Content and My Feeds entries, opened in the dialog. | [my-feeds.js:77](public/js/pages/my-feeds.js#L77), [my-feeds.js:87](public/js/pages/my-feeds.js#L87), [entry-detail.js:84](public/js/views/entry-detail.js#L84) +3 |
| `EntryForm.open` | [44](public/js/views/entry-form.js#L44) | Opens the form in a modal. `entry` is the record being edited, or null to create one. `onSaved(entry)` runs after the store has written. | [my-feeds.js:77](public/js/pages/my-feeds.js#L77), [my-feeds.js:87](public/js/pages/my-feeds.js#L87), [entry-detail.js:84](public/js/views/entry-detail.js#L84) +2 |
| `field` | [55](public/js/views/entry-form.js#L55) | One labelled control of the entry form: label, input and the error slot under it. | [register.js:55](public/js/pages/register.js#L55), [register.js:58](public/js/pages/register.js#L58), [register.js:61](public/js/pages/register.js#L61) +10 |
| `submit` | [92](public/js/views/entry-form.js#L92) | Validates the form and saves the entry, showing the first failing field instead of saving. | [login.js:120](public/js/pages/login.js#L120), [register.js:86](public/js/pages/register.js#L86), [entry-form.js:127](public/js/views/entry-form.js#L127) +3 |
| `fail` | [103](public/js/views/entry-form.js#L103) | Shows one error message under the form. | [register.js:103](public/js/pages/register.js#L103), [entry-form.js:109](public/js/views/entry-form.js#L109), [entry-form.js:111](public/js/views/entry-form.js#L111) +4 |

### `public/js/views/entry-page.js`

> Both surfaces are the same page: a title row with a create button, a search box, a category filter, the view switch, the items and a pager. Only the collection and the detail page differ, so each page file is a two-line subclass and this class holds the behaviour.

Loaded by: [content.html](public/content.html#L111), [lists.html](public/lists.html#L111)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**EntryPage** (class)` | [24](public/js/views/entry-page.js#L24) | The page Lists and Content share: a title row, a create button, search, the category filter, the view switch, the items and a pager. | [entry-page.js:213](public/js/views/entry-page.js#L213) |
| `EntryPage.constructor` | [33](public/js/views/entry-page.js#L33) | Takes the collection it shows and the detail page its cards link to. | [content.js:25](public/js/pages/content.js#L25), [lists.js:26](public/js/pages/lists.js#L26) |
| `EntryPage.mount` | [43](public/js/views/entry-page.js#L43) | Sets up the item host, the category filter and the view switch, then paints. | [base-page.js:41](public/js/core/base-page.js#L41) |
| `EntryPage.bind` | [55](public/js/views/entry-page.js#L55) | The stars, the create button, the search box, the category filter, the pager and every card action. | [base-page.js:42](public/js/core/base-page.js#L42) |
| `EntryPage.renderKinds` | [95](public/js/views/entry-page.js#L95) | The category filter: every kind of this surface, plus "All" | [entry-page.js:45](public/js/views/entry-page.js#L45) |
| `EntryPage.#create` | [109](public/js/views/entry-page.js#L109) | Opens the entry form for a new entry and repaints after it is saved. | [entry-page.js:59](public/js/views/entry-page.js#L59), [entry-page.js:201](public/js/views/entry-page.js#L201) |
| `EntryPage.#edit` | [118](public/js/views/entry-page.js#L118) | Opens the entry form for one entry and repaints after it is saved. | [entry-page.js:78](public/js/views/entry-page.js#L78) |
| `EntryPage.#remove` | [128](public/js/views/entry-page.js#L128) | Confirms, then deletes one entry and repaints. | [entry-page.js:80](public/js/views/entry-page.js#L80) |
| `EntryPage.#visible` | [158](public/js/views/entry-page.js#L158) | The entries matching the search text and the chosen category. | [entry-page.js:174](public/js/views/entry-page.js#L174) |
| `EntryPage.render` | [173](public/js/views/entry-page.js#L173) | Paints one page of entries and the pager. | [entry-page.js:47](public/js/views/entry-page.js#L47), [entry-page.js:48](public/js/views/entry-page.js#L48), [entry-page.js:65](public/js/views/entry-page.js#L65) +5 |

### `public/js/views/item-view.js`

> A read-only feed item and an entry the owner made look the same on purpose: a picture, a title, one line of context, the description, the tags, a price when there is one, and a star. The three view modes only change the frame, which is why the switch is one class on the container.

Loaded by: [content-item.html](public/content-item.html#L79), [content.html](public/content.html#L109), [feeds.html](public/feeds.html#L106) and 3 more pages

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**ItemView** (class)` | [25](public/js/views/item-view.js#L25) | One renderer for a feed item and for an entry: the same card, whichever way the item arrived. | [feeds.js:169](public/js/pages/feeds.js#L169), [my-feeds.js:135](public/js/pages/my-feeds.js#L135), [entry-detail.js:123](public/js/views/entry-detail.js#L123) +6 |
| `ItemView.label` | [30](public/js/views/item-view.js#L30) | "Product" for a list entry, "Users" for a feed item | [item-view.js:90](public/js/views/item-view.js#L90) |
| `ItemView.picture` | [41](public/js/views/item-view.js#L41) | The picture an item shows: a feed item carries one, an entry carries up to three and the first is its cover. Reading only `image` left every entry without a picture on the lists, the stars and the favorites page. | [item-view.js:78](public/js/views/item-view.js#L78) |
| `ItemView.icon` | [49](public/js/views/item-view.js#L49) | The placeholder icon for an item with no picture, chosen from its collection or its feed. | [entry-detail.js:123](public/js/views/entry-detail.js#L123), [item-view.js:84](public/js/views/item-view.js#L84) |
| `ItemView.paint` | [60](public/js/views/item-view.js#L60) | Paints a whole collection into one host | [feeds.js:169](public/js/pages/feeds.js#L169), [my-feeds.js:135](public/js/pages/my-feeds.js#L135), [entry-page.js:177](public/js/views/entry-page.js#L177) |
| `ItemView.node` | [77](public/js/views/item-view.js#L77) | One item, as a card or as a row: the mode is on the container | [item-view.js:67](public/js/views/item-view.js#L67) |

### `public/js/views/team-form.js`

> One form for the two places a member is written: the Team page and the member's own detail page. Name and role are required; the rest is optional and is shown on the detail page when it is filled in.

Loaded by: [team-member.html](public/team-member.html#L79), [team.html](public/team.html#L79)

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `**TeamForm** (class)` | [28](public/js/views/team-form.js#L28) | The create and edit form for a team member, opened in the dialog. | [team-member.js:51](public/js/pages/team-member.js#L51), [team.js:42](public/js/pages/team.js#L42), [team.js:94](public/js/pages/team.js#L94) +1 |
| `TeamForm.open` | [33](public/js/views/team-form.js#L33) | Opens the member form for a new or an existing member, validates it and calls back after a save. | [team-member.js:51](public/js/pages/team-member.js#L51), [team.js:42](public/js/pages/team.js#L42), [team.js:94](public/js/pages/team.js#L94) |
| `submit` | [51](public/js/views/team-form.js#L51) | Validates the member form and saves it, showing the first failing field instead of saving. | [login.js:120](public/js/pages/login.js#L120), [register.js:86](public/js/pages/register.js#L86), [entry-form.js:127](public/js/views/entry-form.js#L127) +3 |
| `fail` | [59](public/js/views/team-form.js#L59) | Shows one error message under the member form. | [register.js:103](public/js/pages/register.js#L103), [entry-form.js:109](public/js/views/entry-form.js#L109), [entry-form.js:111](public/js/views/entry-form.js#L111) +4 |

### `tests/e2e.mjs`

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `check` | [56](tests/e2e.mjs#L56) | Records one check: its name, whether it passed and an optional detail line. | [e2e.mjs:170](tests/e2e.mjs#L170), [e2e.mjs:171](tests/e2e.mjs#L171), [e2e.mjs:176](tests/e2e.mjs#L176) +51 |
| `wait` | [97](tests/e2e.mjs#L97) | Waits a fixed number of milliseconds, for the page to settle after an action. | [e2e.mjs:107](tests/e2e.mjs#L107), [e2e.mjs:138](tests/e2e.mjs#L138), [e2e.mjs:152](tests/e2e.mjs#L152) +14 |
| `open` | [103](tests/e2e.mjs#L103) | Opens one page of the site in the test browser and waits for it to settle, or for a selector. | [e2e.mjs:169](tests/e2e.mjs#L169), [e2e.mjs:175](tests/e2e.mjs#L175), [e2e.mjs:184](tests/e2e.mjs#L184) +21 |
| `count` | [114](tests/e2e.mjs#L114) | How many elements match a selector on the test page. | [e2e.mjs:170](tests/e2e.mjs#L170), [e2e.mjs:176](tests/e2e.mjs#L176), [e2e.mjs:211](tests/e2e.mjs#L211) +25 |
| `text` | [119](tests/e2e.mjs#L119) | The text content of the first element matching a selector. | [e2e.mjs:192](tests/e2e.mjs#L192), [e2e.mjs:216](tests/e2e.mjs#L216), [e2e.mjs:236](tests/e2e.mjs#L236) +10 |
| `attr` | [124](tests/e2e.mjs#L124) | One attribute of the first element matching a selector. | [e2e.mjs:248](tests/e2e.mjs#L248), [e2e.mjs:273](tests/e2e.mjs#L273), [e2e.mjs:279](tests/e2e.mjs#L279) +5 |
| `storage` | [129](tests/e2e.mjs#L129) | Reads one localStorage value in the test page, parsed as JSON when it is JSON. | [e2e.mjs:191](tests/e2e.mjs#L191), [e2e.mjs:198](tests/e2e.mjs#L198), [e2e.mjs:205](tests/e2e.mjs#L205) +1 |
| `click` | [135](tests/e2e.mjs#L135) | Clicks the first element matching a selector. | [e2e.mjs:189](tests/e2e.mjs#L189), [e2e.mjs:195](tests/e2e.mjs#L195), [e2e.mjs:196](tests/e2e.mjs#L196) +24 |
| `clickAndWait` | [145](tests/e2e.mjs#L145) | Clicks an element and waits for the page to settle afterwards. | [e2e.mjs:354](tests/e2e.mjs#L354), [e2e.mjs:359](tests/e2e.mjs#L359), [e2e.mjs:379](tests/e2e.mjs#L379) |
| `type` | [159](tests/e2e.mjs#L159) | Types text into the first element matching a selector. | [e2e.mjs:185](tests/e2e.mjs#L185), [e2e.mjs:186](tests/e2e.mjs#L186), [e2e.mjs:187](tests/e2e.mjs#L187) +14 |

### `tests/i18n-coverage.mjs`

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `loadDict` | [22](tests/i18n-coverage.mjs#L22) | Loads one language dictionary into an empty sandbox and returns the object it registered. | [i18n-coverage.mjs:28](tests/i18n-coverage.mjs#L28), [i18n-coverage.mjs:29](tests/i18n-coverage.mjs#L29) |
| `walk` | [35](tests/i18n-coverage.mjs#L35) | Every file under a directory, recursively, for the key scan. | [i18n-coverage.mjs:38](tests/i18n-coverage.mjs#L38), [i18n-coverage.mjs:45](tests/i18n-coverage.mjs#L45) |

### `tests/images.mjs`

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `check` | [76](tests/images.mjs#L76) | Records one picture check: its label, whether it passed and an optional detail. | [images.mjs:167](tests/images.mjs#L167), [images.mjs:168](tests/images.mjs#L168), [images.mjs:170](tests/images.mjs#L170) +24 |
| `wait` | [90](tests/images.mjs#L90) | Waits a fixed number of milliseconds. | [images.mjs:99](tests/images.mjs#L99), [images.mjs:139](tests/images.mjs#L139), [images.mjs:154](tests/images.mjs#L154) +6 |
| `open` | [96](tests/images.mjs#L96) | Opens one page of the site in the test browser with the feed APIs blocked, then waits. | [images.mjs:143](tests/images.mjs#L143), [images.mjs:160](tests/images.mjs#L160), [images.mjs:182](tests/images.mjs#L182) +8 |
| `cards` | [106](tests/images.mjs#L106) | Every card: its title, whether it shows a picture, and whether that picture decoded | [images.mjs:161](tests/images.mjs#L161), [images.mjs:183](tests/images.mjs#L183), [images.mjs:199](tests/images.mjs#L199) +5 |
| `stored` | [122](tests/images.mjs#L122) | The entries as they are stored in localStorage, for comparing what was saved with what is shown. | [images.mjs:162](tests/images.mjs#L162), [images.mjs:206](tests/images.mjs#L206), [images.mjs:304](tests/images.mjs#L304) |
| `upload` | [132](tests/images.mjs#L132) | Drives a real file upload through the picker's file input. | [images.mjs:186](tests/images.mjs#L186), [images.mjs:250](tests/images.mjs#L250) |

### `tests/profile.mjs`

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `text` | [45](tests/profile.mjs#L45) | The text content of the first element matching a selector. | [profile.mjs:50](tests/profile.mjs#L50), [profile.mjs:113](tests/profile.mjs#L113), [profile.mjs:123](tests/profile.mjs#L123) |
| `value` | [50](tests/profile.mjs#L50) | The text of one read-only profile row. | [profile.mjs:74](tests/profile.mjs#L74), [profile.mjs:75](tests/profile.mjs#L75), [profile.mjs:76](tests/profile.mjs#L76) +9 |
| `input` | [55](tests/profile.mjs#L55) | The selector of one field inside the profile editor. | [profile.mjs:62](tests/profile.mjs#L62), [profile.mjs:63](tests/profile.mjs#L63), [profile.mjs:83](tests/profile.mjs#L83) +3 |
| `fill` | [60](tests/profile.mjs#L60) | Clears one field and types a new value into it. | [profile.mjs:87](tests/profile.mjs#L87), [profile.mjs:97](tests/profile.mjs#L97), [profile.mjs:101](tests/profile.mjs#L101) +3 |
| `active` | [69](tests/profile.mjs#L69) | Whether the given element is the focused one. | [profile.mjs:86](tests/profile.mjs#L86), [profile.mjs:94](tests/profile.mjs#L94), [profile.mjs:114](tests/profile.mjs#L114) |
| `fits` | [128](tests/profile.mjs#L128) | Whether the profile panel fits inside the viewport without horizontal overflow. | [profile.mjs:135](tests/profile.mjs#L135), [profile.mjs:138](tests/profile.mjs#L138) |

### `tools/docmap.mjs`

> Every function in this project carries a doc comment: /** * What the function is for, in one or two sentences. * Used by: public/js/pages/lists.js:63 (ListsPage.mount) */ The first line is written by hand. The "Used by" line is generated from the code by this script, because line numbers rot the moment someone edits a file. node tools/docmap.mjs            verify every "Used by" link and the map node tools/docmap.mjs --write    rewrite the links and docs/CODE-MAP.md node tools/docmap.mjs --dump     print what the scanner found (debugging) No dependencies. The scanner is a tokenizer plus the handful of declaration shapes this project uses: classes, class methods and fields, object literal methods, function declarations, arrow consts, and Python defs in build_pages.py.

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `rel` | [32](tools/docmap.mjs#L32) | A path relative to the project root, with forward slashes, which is how every link in this project is written. | [docmap.mjs:462](tools/docmap.mjs#L462) |
| `regexExpected` | [47](tools/docmap.mjs#L47) | Whether a / at this point starts a regex literal rather than a division, judged from the previous token. | [docmap.mjs:106](tools/docmap.mjs#L106) |
| `tokenize` | [64](tools/docmap.mjs#L64) | Splits one JavaScript file into tokens, skipping strings, template literals, comments and regex literals so a brace inside them never counts. | [docmap.mjs:199](tools/docmap.mjs#L199) |
| `push` | [71](tools/docmap.mjs#L71) | Appends one token to the list the tokenizer is building. | [docmap.mjs:79](tools/docmap.mjs#L79), [docmap.mjs:85](tools/docmap.mjs#L85), [docmap.mjs:92](tools/docmap.mjs#L92) +8 |
| `skipBalanced` | [150](tools/docmap.mjs#L150) | The index just past the bracket that closes the one at i. | [docmap.mjs:174](tools/docmap.mjs#L174), [docmap.mjs:286](tools/docmap.mjs#L286), [docmap.mjs:309](tools/docmap.mjs#L309) +5 |
| `readParams` | [170](tools/docmap.mjs#L170) | The parameter list of a function, flattened to text for the map. | [docmap.mjs:294](tools/docmap.mjs#L294), [docmap.mjs:339](tools/docmap.mjs#L339), [docmap.mjs:376](tools/docmap.mjs#L376) +1 |
| `scanJs` | [195](tools/docmap.mjs#L195) | Finds every class, method, function and arrow const in one JavaScript file, with the line its doc comment belongs above. | [docmap.mjs:473](tools/docmap.mjs#L473) |
| `classAt` | [210](tools/docmap.mjs#L210) | The class whose body the current token sits in, if any. | [docmap.mjs:273](tools/docmap.mjs#L273), [docmap.mjs:321](tools/docmap.mjs#L321) |
| `labelAt` | [220](tools/docmap.mjs#L220) | The nearest named object or block, used to name an object literal's methods. | not called anywhere |
| `scanPy` | [415](tools/docmap.mjs#L415) | Finds every def in a Python file, with its line. | [docmap.mjs:473](tools/docmap.mjs#L473) |
| `walk` | [443](tools/docmap.mjs#L443) | Every file under a directory, recursively, skipping node_modules and dot directories. | [docmap.mjs:451](tools/docmap.mjs#L451), [docmap.mjs:462](tools/docmap.mjs#L462) |
| `loadProject` | [461](tools/docmap.mjs#L461) | Reads and scans every first-party file, every HTML page and its script tags, and builds the class index. | [docmap.mjs:1582](tools/docmap.mjs#L1582), [docmap.mjs:1607](tools/docmap.mjs#L1607), [docmap.mjs:1609](tools/docmap.mjs#L1609) +1 |
| `pagesLoading` | [506](tools/docmap.mjs#L506) | The HTML pages that load one JavaScript file, from their script tags. | [docmap.mjs:1404](tools/docmap.mjs#L1404) |
| `receiversOf` | [520](tools/docmap.mjs#L520) | The variable names in one file that hold an instance of a class, from new Class() and Class.instance / Class.shared. | [docmap.mjs:635](tools/docmap.mjs#L635) |
| `assignFrom` | [528](tools/docmap.mjs#L528) | Adds the name on the left of an = when the value on the right is an instance of the class being looked for. | [docmap.mjs:536](tools/docmap.mjs#L536), [docmap.mjs:537](tools/docmap.mjs#L537), [docmap.mjs:539](tools/docmap.mjs#L539) |
| `findUsages` | [548](tools/docmap.mjs#L548) | Every place a symbol is called, referenced, overridden or constructed, with how it is reached. | [docmap.mjs:812](tools/docmap.mjs#L812), [docmap.mjs:1307](tools/docmap.mjs#L1307) |
| `add` | [555](tools/docmap.mjs#L555) | Records one usage, skipping duplicates. | [docmap.mjs:574](tools/docmap.mjs#L574), [docmap.mjs:575](tools/docmap.mjs#L575), [docmap.mjs:576](tools/docmap.mjs#L576) +21 |
| `isDefinitionLine` | [565](tools/docmap.mjs#L565) | Whether a hit is the symbol's own definition line. | [docmap.mjs:573](tools/docmap.mjs#L573), [docmap.mjs:613](tools/docmap.mjs#L613), [docmap.mjs:678](tools/docmap.mjs#L678) +1 |
| `isModuleFile` | [714](tools/docmap.mjs#L714) | Whether a file has its own scope: an ES module or a Python file, as opposed to the browser scripts that share window.DB. | [docmap.mjs:668](tools/docmap.mjs#L668), [docmap.mjs:673](tools/docmap.mjs#L673) |
| `exportedNames` | [723](tools/docmap.mjs#L723) | The names a script hands out on DB, so a bare helper can also be found as Settings.choices. | [docmap.mjs:667](tools/docmap.mjs#L667) |
| `docAbove` | [743](tools/docmap.mjs#L743) | The comment block directly above a line, as text and line range, or null. | [docmap.mjs:1037](tools/docmap.mjs#L1037), [docmap.mjs:1071](tools/docmap.mjs#L1071) |
| `readUsedBy` | [771](tools/docmap.mjs#L771) | The "Used by:" text of a doc block, or null when it has none. | [docmap.mjs:1051](tools/docmap.mjs#L1051) |
| `symbolLabel` | [783](tools/docmap.mjs#L783) | A symbol as it is written in prose: Owner.name, or name for a module-level function. | not called anywhere |
| `looseUsages` | [791](tools/docmap.mjs#L791) | Same-name member accesses whose receiver type cannot be proven, used only when no proven call site exists. | [docmap.mjs:814](tools/docmap.mjs#L814) |
| `usedByText` | [811](tools/docmap.mjs#L811) | The value of one "Used by:" line: up to four places, then a pointer to the map. | [docmap.mjs:1063](tools/docmap.mjs#L1063) |
| `rank` | [826](tools/docmap.mjs#L826) | Sort order for usage lines: own file first, then overrides, then other files, then tests. | [docmap.mjs:828](tools/docmap.mjs#L828) |
| `isDbImport` | [839](tools/docmap.mjs#L839) | Whether a token sits inside a const { ... } = DB destructuring, which is an import rather than a call site. | [docmap.mjs:580](tools/docmap.mjs#L580), [docmap.mjs:694](tools/docmap.mjs#L694) |
| `ownerAt` | [869](tools/docmap.mjs#L869) | The named function a line sits inside, or the module body | [docmap.mjs:953](tools/docmap.mjs#L953) |
| `scanAnonymous` | [885](tools/docmap.mjs#L885) | Every anonymous function in one file, with what wires it up | [docmap.mjs:995](tools/docmap.mjs#L995), [docmap.mjs:1345](tools/docmap.mjs#L1345), [docmap.mjs:1443](tools/docmap.mjs#L1443) +2 |
| `anonLine` | [951](tools/docmap.mjs#L951) | One readable line for an anonymous function | [docmap.mjs:996](tools/docmap.mjs#L996) |
| `writeAnonComments` | [990](tools/docmap.mjs#L990) | Inserts or refreshes one comment line above every anonymous function | [docmap.mjs:1606](tools/docmap.mjs#L1606) |
| `collectSymbols` | [1027](tools/docmap.mjs#L1027) | Every class and function in the project, each with the doc block above it, its purpose text and its Used by text. | [docmap.mjs:1100](tools/docmap.mjs#L1100), [docmap.mjs:1321](tools/docmap.mjs#L1321), [docmap.mjs:1518](tools/docmap.mjs#L1518) +1 |
| `usedByFor` | [1062](tools/docmap.mjs#L1062) | The Used by text for one symbol, with the line numbers as they are in the files right now. | [docmap.mjs:1136](tools/docmap.mjs#L1136) |
| `blockSpan` | [1070](tools/docmap.mjs#L1070) | Where a symbol's doc block starts and ends, or the line a new block would go above. | [docmap.mjs:1086](tools/docmap.mjs#L1086), [docmap.mjs:1112](tools/docmap.mjs#L1112) |
| `blockLines` | [1084](tools/docmap.mjs#L1084) | The lines of a doc block for one symbol: its purpose, then the Used by line. | [docmap.mjs:1140](tools/docmap.mjs#L1140) |
| `writeUsedBy` | [1099](tools/docmap.mjs#L1099) | Rewrites every Used by line from the current code, in two steps so the numbers account for the blocks themselves. | [docmap.mjs:1607](tools/docmap.mjs#L1607) |
| `shiftLine` | [1121](tools/docmap.mjs#L1121) | Where an old line number lands after the doc blocks above it are rewritten. | not called anywhere |
| `fileBanner` | [1267](tools/docmap.mjs#L1267) | The banner comment at the top of a source file: its one-line title and the paragraph under it. | [docmap.mjs:1396](tools/docmap.mjs#L1396) |
| `mdLink` | [1290](tools/docmap.mjs#L1290) | A markdown link to one line of one file, the form that works on GitHub and in the VS Code preview. | [docmap.mjs:1310](tools/docmap.mjs#L1310), [docmap.mjs:1407](tools/docmap.mjs#L1407) |
| `purposeOf` | [1296](tools/docmap.mjs#L1296) | The first part of a symbol's purpose, short enough for one table cell in the map. | not called anywhere |
| `usageCell` | [1305](tools/docmap.mjs#L1305) | The Used by cell of the map's table: up to three linked call sites. | not called anywhere |
| `mapText` | [1320](tools/docmap.mjs#L1320) | Builds the whole code map: how to read it, how a page starts, the folders, the pages, every file with its symbols, and what is not covered. | not called anywhere |
| `p` | [1332](tools/docmap.mjs#L1332) | Appends one line to the map being built. | [docmap.mjs:32](tools/docmap.mjs#L32), [docmap.mjs:464](tools/docmap.mjs#L464), [docmap.mjs:466](tools/docmap.mjs#L466) +134 |
| `checkProject` | [1516](tools/docmap.mjs#L1516) | Every problem with the comments and the map: a missing doc block, a link past the end of a file, a line that no longer holds the symbol. | [docmap.mjs:1611](tools/docmap.mjs#L1611), [docmap.mjs:1622](tools/docmap.mjs#L1622) |
| `main` | [1580](tools/docmap.mjs#L1580) | Reads the mode from the command line and runs the check, the write or the dump. | [docmap.mjs:1633](tools/docmap.mjs#L1633) |

### `tools/screenshots.mjs`

| Symbol | Line | What it does | Used by |
| --- | --- | --- | --- |
| `portrait` | [50](tools/screenshots.mjs#L50) | A portrait for the profile page, drawn inline so the set needs no assets | [screenshots.mjs:73](tools/screenshots.mjs#L73), [screenshots.mjs:74](tools/screenshots.mjs#L74) |
| `wait` | [98](tools/screenshots.mjs#L98) | Waits a fixed number of milliseconds before the next step. | [screenshots.mjs:120](tools/screenshots.mjs#L120), [screenshots.mjs:131](tools/screenshots.mjs#L131), [screenshots.mjs:144](tools/screenshots.mjs#L144) +5 |
| `shot` | [115](tools/screenshots.mjs#L115) | Takes one screenshot of a page, optionally after an action, and saves it under screenshots/. | [screenshots.mjs:126](tools/screenshots.mjs#L126), [screenshots.mjs:135](tools/screenshots.mjs#L135), [screenshots.mjs:137](tools/screenshots.mjs#L137) +23 |

## Anonymous callbacks

387 functions in this project have no name of their own: the arrow handed to an
`addEventListener`, the per-item callback of a `map`, the `then()` of a promise, the module
wrapper at the top of every file. Each one carries a single line comment above the statement it
starts, saying what fires it and which named function it lives in:

```js
// Anonymous click listener on this.root, inside ProfilePage.bind.
```

`grep -rn "// Anonymous" public/js` lists them all. Counts per file:

| File | Anonymous functions |
| --- | --- |
| `public/js/core/account-menu.js` | 3 |
| `public/js/core/api-client.js` | 4 |
| `public/js/core/auth.js` | 9 |
| `public/js/core/base-page.js` | 3 |
| `public/js/core/demo-data.js` | 1 |
| `public/js/core/dummy-client.js` | 2 |
| `public/js/core/entries-store.js` | 10 |
| `public/js/core/erp-client.js` | 3 |
| `public/js/core/favorites-store.js` | 9 |
| `public/js/core/feeds-client.js` | 12 |
| `public/js/core/format.js` | 2 |
| `public/js/core/layout.js` | 6 |
| `public/js/core/modal.js` | 2 |
| `public/js/core/nav.js` | 1 |
| `public/js/core/people.js` | 3 |
| `public/js/core/picker.js` | 7 |
| `public/js/core/pictures.js` | 8 |
| `public/js/core/rating.js` | 2 |
| `public/js/core/settings.js` | 4 |
| `public/js/core/star.js` | 2 |
| `public/js/core/table.js` | 2 |
| `public/js/core/team-store.js` | 9 |
| `public/js/core/theme.js` | 5 |
| `public/js/core/toast.js` | 3 |
| `public/js/core/utils.js` | 4 |
| `public/js/core/validation.js` | 1 |
| `public/js/core/view-switch.js` | 3 |
| `public/js/i18n/en.js` | 1 |
| `public/js/i18n/fr.js` | 1 |
| `public/js/i18n/i18n.js` | 2 |
| `public/js/pages/content-item.js` | 1 |
| `public/js/pages/content.js` | 1 |
| `public/js/pages/dashboard.js` | 6 |
| `public/js/pages/devtools.js` | 8 |
| `public/js/pages/favorites.js` | 6 |
| `public/js/pages/feeds.js` | 12 |
| `public/js/pages/list-item.js` | 1 |
| `public/js/pages/lists.js` | 1 |
| `public/js/pages/login.js` | 3 |
| `public/js/pages/my-feeds.js` | 14 |
| `public/js/pages/profile.js` | 10 |
| `public/js/pages/register.js` | 2 |
| `public/js/pages/settings.js` | 11 |
| `public/js/pages/team-member.js` | 5 |
| `public/js/pages/team.js` | 14 |
| `public/js/pages/users.js` | 7 |
| `public/js/views/entry-detail.js` | 7 |
| `public/js/views/entry-form.js` | 4 |
| `public/js/views/entry-page.js` | 18 |
| `public/js/views/item-view.js` | 5 |
| `public/js/views/team-form.js` | 4 |
| `tests/e2e.mjs` | 18 |
| `tests/i18n-coverage.mjs` | 4 |
| `tests/images.mjs` | 36 |
| `tests/profile.mjs` | 8 |
| `tools/docmap.mjs` | 36 |
| `tools/screenshots.mjs` | 21 |

## Styles

The stylesheets are compiled, so there are no functions to document here: each partial owns one
component or one page. Edit the partial, then run `npm run build:scss`.

| Partial | What it styles |
| --- | --- |
| `src/scss/abstracts/_functions.scss` | The two helpers: a rem conversion and a colour with an alpha channel. |
| `src/scss/abstracts/_index.scss` | Forwards the three abstract partials so a component writes @use "../abstracts" as *. |
| `src/scss/abstracts/_mixins.scss` | The breakpoint mixin and the repeated rules (focus ring, truncation, card surface). |
| `src/scss/abstracts/_variables.scss` | The tokens: colours, radii, spacing, shadows, breakpoints, z-index layers. |
| `src/scss/base/_accents.scss` | The five accent colours, as the [data-accent] overrides. |
| `src/scss/base/_helpers.scss` | The small utility classes the markup relies on. |
| `src/scss/base/_root.scss` | The custom properties on :root, including the accent variable every component reads. |
| `src/scss/base/_typography.scss` | The type scale, the font stacks and the heading rules. |
| `src/scss/components/_badge.scss` | The small tag and status badges. |
| `src/scss/components/_button.scss` | The button variants and their states. |
| `src/scss/components/_card.scss` | The card surface and its head and body. |
| `src/scss/components/_empty-state.scss` | The block shown for an empty list or a failed request. |
| `src/scss/components/_form.scss` | Fields, labels, errors, selects and the toolbar search box. |
| `src/scss/components/_gate.scss` | The panel a visitor sees instead of an account page. |
| `src/scss/components/_item.scss` | The item card and row: picture, title, star, tags, price. |
| `src/scss/components/_list-item.scss` | The detail page of one entry. |
| `src/scss/components/_lock.scss` | The panel that asks for the devtools unlock word. |
| `src/scss/components/_media.scss` | The picture picker: slots, the add button and the controls. |
| `src/scss/components/_modal.scss` | The dialog, its backdrop and its action row. |
| `src/scss/components/_pagination.scss` | The pager under a list. |
| `src/scss/components/_rating.scss` | The five-star rating. |
| `src/scss/components/_settings.scss` | The settings control rows. |
| `src/scss/components/_skeleton.scss` | The loading placeholders. |
| `src/scss/components/_storage.scss` | The devtools storage table. |
| `src/scss/components/_switcher.scss` | The theme, language and accent switchers. |
| `src/scss/components/_table.scss` | The data tables. |
| `src/scss/components/_toast.scss` | The toast host and its messages. |
| `src/scss/components/_view-switch.scss` | The list/grid switch. |
| `src/scss/layout/_header.scss` | The page header row: title, drawer button and account chip. |
| `src/scss/layout/_shell.scss` | The grid that holds the sidebar, the header and the page body, plus the backdrop. |
| `src/scss/layout/_sidebar.scss` | The navigation column, and the drawer it becomes below the tablet breakpoint. |
| `src/scss/main.scss` | The entry that imports every partial in order. |
| `src/scss/pages/_auth.scss` | The sign-in and registration page. |
| `src/scss/pages/_dashboard.scss` | The dashboard tiles and the recent list. |
| `src/scss/pages/_devtools.scss` | The styleguide page and its lock. |
| `src/scss/pages/_entries.scss` | The Lists, Content and My Feeds pages. |
| `src/scss/pages/_favorites.scss` | The favourites groups and rows. |
| `src/scss/pages/_feeds.scss` | The feeds page: tabs, the source note and the item list. |
| `src/scss/pages/_profile.scss` | The profile summary, the editor and the picture grid. |
| `src/scss/pages/_settings.scss` | The settings control rows. |
| `src/scss/pages/_team.scss` | The team tables and the member page. |
| `src/scss/pages/_users.scss` | The users table and the row that expands under a person. |
| `src/scss/themes/_dark.scss` | The dark theme overrides, keyed off [data-theme="dark"]. |
| `src/scss/vendors/_bootstrap-bridge.scss` | The rules that make Bootstrap components follow this design. |

## Project files

| File | What it is |
| --- | --- |
| `package.json` | The npm manifest: the build, serve, test and screenshot scripts, and the two runtime dependencies (Bootstrap, jQuery) plus the dev dependencies (Sass, Tailwind, puppeteer-core). |
| `package-lock.json` | The locked dependency tree npm install reads. Generated by npm, not edited by hand. |
| `README.md` | What the project is, how to run it, the folder layout, the stack and the demo notes. |
| `WALKTHROUGH.md` | A guided tour of every page and component in the order to look at them. |
| `CODE-MAP.md` | This file: every folder and file, and every function with where it is called. |
| `build_pages.py` | Generates the fifteen HTML pages from one shared shell, so the head, the sidebar and the script order are written once. |
| `public/favicon.svg` | The tab icon. |
| `src/tailwind/input.css` | Tailwind entry: theme tokens and the utilities the markup uses. Compiled to public/css/tailwind.css. |
| `public/vendor/fonts/fonts.css` | The @font-face rules for the self-hosted families. |

## Third-party, generated and binary files

These are in the project and are listed here so nothing is unaccounted for, but they are not
hand-edited and carry no doc comments: a change belongs in the source they are built from, or in
the library it came from.

| Path | What it is | How it is produced |
| --- | --- | --- |
| `public/vendor/bootstrap/` | Bootstrap 5.3 CSS and bundle (with Popper). Third-party, unmodified. | Copied in unmodified. |
| `public/vendor/jquery/` | jQuery 3.7.1 minified. Third-party, unmodified; loaded by the one page that uses it. | Copied in unmodified. |
| `public/vendor/fonts/` | Self-hosted font files: Inter, Roboto, Lato, Nunito, Montserrat, Open Sans, Poppins, plus a Material Symbols fallback. Third-party, unmodified. | Copied in unmodified. |
| `screenshots/` | 28 PNG screenshots of every page and state. | `npm run shots` (tools/screenshots.mjs). |
| `public/favicon.svg` | The tab icon. | Hand-written. |
| `src/tailwind/input.css` | Tailwind entry: theme tokens and the utilities the markup uses. Compiled to public/css/tailwind.css. | Source. |
| `public/css/main.css` | Compiled from src/scss/main.scss by npm run build:scss. Generated: edit the SCSS instead. | Build output. |
| `public/css/tailwind.css` | Compiled from src/tailwind/input.css by npm run build:tw. Generated. | Build output. |
| `public/vendor/fonts/fonts.css` | The @font-face rules for the self-hosted families. | Hand-written. |
| `public/vendor/fonts/ui/*.woff2` | 11 font files. | Third-party. |

## What this map does not cover

- **Anonymous callbacks.** A `() => {}` passed straight into `addEventListener`, `map` or a props
  object is not listed on its own. Its enclosing named function documents it ("binds the click
  handler", "paints one row"), and that function carries the usage links.
- **Line-level references inside a string.** A selector such as `[data-star]` is matched to the
  HTML page by hand, not by this tool; the page table above lists the pages, not every attribute.
- **Third-party and generated files** listed above, which have no first-party functions.
- **CSS, HTML and JSON** have no functions, so they are described by role rather than annotated.

## Keeping this true

```bash
node tools/docmap.mjs          # verify every link and the coverage of the map
node tools/docmap.mjs --write  # rewrite the Used by lines and this file
```

The check fails when a function has no doc comment, when a link points past the end of a file,
or when the line it names no longer holds the symbol it claims.
