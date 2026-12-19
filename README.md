# DevBoard

**A small-business dashboard and publishing surface, in plain JavaScript.**

DevBoard is a working dashboard for a small business: it reads a live feed from six public APIs, and it lets the owner keep their own lists, content, feed entries, team and profile. The account, the records and the preferences all live in the browser. Sixteen pages, English and French, light and dark themes, no framework and no bundler.

![DevBoard dashboard](screenshots/01-dashboard.png)

- **Live**: https://devboard-t3on.vercel.app/ — the deployed site.
- **Open it**: double-click `public/index.html`, or run `npm install && npm run build && npm run serve` and open `http://localhost:5173`.
- **Sign in**: create an account on `login.html` or `register.html`. There is no server, so the account is a salted SHA-256 hash in `localStorage`.
- **Read the code**: [CODE-MAP.md](CODE-MAP.md) maps every file and every function to the line it is called from.
- **Look around**: `screenshots/` holds 28 pictures of the pages.

## Tech stack

| Layer | What it is |
|---|---|
| Pages | Sixteen static HTML files, written from one template by `build_pages.py` |
| Styles | SCSS in the 7-1 layout (`src/scss`), compiled with Dart Sass; Tailwind CSS v4 utilities compiled from `src/tailwind/input.css`. Both outputs are committed in `public/css` |
| JavaScript | Plain modern JavaScript: classes, private fields, `??`. Classic scripts in IIFEs on one `window.DB` namespace, one class per page extending `BasePage`. No framework, no bundler, no transpiler |
| Data | `fetch` against six public APIs, with an 8 second timeout per request and the last good answer cached; the owner's records in `localStorage` |
| Interface | Hand-written components (table, modal, toast, picture picker, rating, view switch, pagination, star); icons from Material Icons, Font Awesome and Bootstrap Icons over CDN |
| Languages | Two dictionaries (`public/js/i18n/en.js`, `fr.js`) behind one lookup layer |
| Tests | `puppeteer-core` driving headless Chrome, with a hand-rolled check runner instead of a test framework |
| Tooling | npm scripts for the two builds, four test suites, the screenshot set and the generated code map |

## Screenshots

| Feeds: six read-only sources, one tab each | Lists: six kinds of listing, one form |
|---|---|
| ![Feeds](screenshots/02-feeds.png) | ![Lists](screenshots/05-lists.png) |
| **Content**: seven kinds, the same form underneath | **Team**: add, edit, suspend, remove |
| ![Content](screenshots/08-content.png) | ![Team](screenshots/12-team.png) |

Settings in the dark theme, and the same panel as a drawer on a phone:

| ![Settings in the dark theme](screenshots/17-settings-dark.png) | <img src="screenshots/26-drawer-phone.png" width="290" alt="The navigation drawer on a phone"> |
|---|---|

## The sixteen pages

| Page | What it is |
|---|---|
| `login.html` | Sign in, or create the local account from the tab on the form |
| `register.html` | A full registration form: name, email, password, confirmation |
| `index.html` | Dashboard: one medium box for the feed, four medium boxes beside and below it, two lists |
| `feeds.html` | Six read-only sources behind six tabs. Every item carries a star |
| `my-feeds.html` | The owner's own feed entries: add, edit, delete |
| `lists.html` | Six kinds of listing (product, service, project, ad, freelance work, digital product), one form, three view modes |
| `list-item.html` | One list entry by id: gallery, price, description, edit and delete |
| `content.html` | Seven kinds of content (post, article, job, announcement, opportunity, event, news), the same form |
| `content-item.html` | One content entry by id |
| `users.html` | The people in the feed, with the category and the section each one came from |
| `team.html` | The team: add, edit, suspend, delete. Suspended members move to their own block |
| `team-member.html` | One member by id |
| `favorites.html` | Everything starred, grouped, removable from here |
| `profile.html` | Read-only account details, a separate editor, and up to five pictures |
| `settings.html` | Language, theme, brand colour, rows per page, one view mode per surface, developer tools, sign out |
| `devtools.html` | The styleguide and the storage utilities, behind the sign-in and an explicit unlock |

## The six feed sources

All six are public and free. None of them needs a key, and none of them is
bundled with the project: there is no seed file, and no invented data anywhere
in the feed.

| Tab | URL | What is read |
|---|---|---|
| Users | `https://dummyjson.com/users` | 208 users: name, email, city, company, role |
| Products | `https://dummyjson.com/products` | 194 products: title, price, thumbnail, category, rating |
| Projects | `https://databasesample.com/mock/enterprise-resource-planning-system/projects` | 172 projects, with the owner resolved from the employees resource |
| Tasks | `https://databasesample.com/mock/enterprise-resource-planning-system/tasks` | 240 tasks, with the assignee resolved the same way |
| Tech | `https://hacker-news.firebaseio.com/v0/topstories.json`, then `/v0/item/{id}.json` | The first 20 stories: title, author, score, comments, link |
| Events | `https://example-data.com/api/v1/events?limit=25` | 25 events: title, description, venue, online flag, start, attendee count |

**These are third-party APIs.** They are rate-limited, they can change shape,
and none of them promises uptime, so each read is handled like a network
dependency rather than a database:

- every request has its own 8-second timeout, so a slow source cannot hold a tab;
- the last good answer for each source is kept in `localStorage` under
  `devboard:cache:feed:<source>`;
- when a source cannot be reached, the tab shows that stored copy **and says so**,
  with the date it was saved and a button that asks the source again. A cached
  copy is never shown as if it were live;
- with no stored copy either, the tab shows a "could not load" block with a
  retry button, and the dashboard counts that source as unavailable rather
  than zero.

**There are no writes to any API.** This build only ever sends `GET`.

## Run it

```bash
git clone https://github.com/nasser-mohammed-dev/devboard.git
cd devboard
npm install
npm run build      # SCSS and Tailwind into public/css
npm run serve      # http://localhost:5173
```

`npm run build` is only needed after a change to the styles: the compiled CSS is
committed, so the pages open straight from disk without Node at all. The feed
itself needs a connection either way, because every item comes from an API.

With no session, every account page shows a gate that leads to the login form.
Create an account there, or on `register.html`, and the sample entries appear on
the first visit.

## Structure

```
public/js/core/    one responsibility per file
  utils  format  validation  api-client  erp-client  dummy-client  feeds-client  people
  auth  pictures  entries-store  team-store  favorites-store  demo-data
  settings  theme  toast  modal  table  rating  view-switch  picker  star
  nav  account-menu  layout  base-page
public/js/views/   item-view  entry-form  entry-page  entry-detail  team-form
public/js/pages/   one file per page, each extends BasePage
public/js/i18n/    en.js, fr.js, i18n.js
src/scss/          7-1: abstracts, base, layout, components, pages, themes, vendors
src/tailwind/      input.css: the Tailwind entry point and its theme tokens
tests/             e2e.mjs (94 browser checks), images.mjs (the pictures of
                   Lists and Content), profile.mjs, i18n-coverage.mjs (dictionary parity)
tools/             screenshots.mjs, docmap.mjs (the code map and its check)
screenshots/       the set shipped with this project
build_pages.py     writes the sixteen HTML files from one template
CODE-MAP.md        every file, and every function with where it is used
```

Every file is a classic script wrapped in an IIFE that publishes onto one
`window.DB` namespace, loaded with `defer` in dependency order. That is
deliberate: ES modules are fetched with CORS rules, so a module build fails the
moment someone opens `index.html` from disk.

**One client per source.** `core/api-client.js` is the HTTP layer the ERP mock
needs (a bare JSON array, the row count in `X-Total-Count`); `core/erp-client.js`
is the ERP resources on top of it; `core/dummy-client.js` is separate because
DummyJSON answers in an envelope; `core/feeds-client.js` normalizes all six
sources into one item shape and owns the cache and the timeout.

**One store per concern, one key per account.** `core/entries-store.js` holds
lists, content and the owner's feed entries (`devboard:entries:<accountId>`);
`core/team-store.js` holds the team (`devboard:team:<accountId>`);
`core/favorites-store.js` keeps the stars on the account itself, because a star
can point at a feed item or at one of the owner's entries.

## The shell at each size

One panel, three sizes. On a large screen the sidebar is a 288px column and on a
medium one it is 268px; below 900px the same panel becomes a drawer over the
page, 320px wide, and on a phone (or a phone on its side) it is the whole
screen. The drawer closes with its own X, with Escape, or with a tap on the dim
layer beside it.

`div.db-backdrop` is that dim layer, not the panel: it is the size of the
viewport at every width and it only draws while the drawer is open. The
hamburger and the drawer's close button exist only where the drawer does, and
the account dropdown in the header keeps its own state, so it still opens on a
phone where the drawer covers the page.

## What is client-side, and why

The account is local: a salted SHA-256 hash in `localStorage`, no server. The
session is the account id, and the gate on an account page is a real gate for
this app but not a security boundary: everything runs in the browser, which is
why `devtools.html` says so in as many words, on top of its own unlock step.

The preferences are local too: theme, language, accent, rows per page, and one
view mode per surface (`devboard:view:feeds`, `:lists`, `:content`). Every key
this app owns starts with `devboard:`, which is also the only thing "delete
account data" may touch.

**Where the developer tools and the sign-out live**: the sidebar carries a
Styleguide entry, and the developer tools themselves are reached from the
bottom of `settings.html`, followed by a separated Sign out row that ends the
session and returns to `login.html`.

## The sample entries an account starts with

The first visit of an account copies a small set of samples into its own keys:
four list entries, four content entries, two feed entries and five team
members, so the pages are not empty on the first look. They are ordinary
records: editable, deletable, and never restored once deleted (the stored
payload carries a `seeded` flag). "Put the samples back" on the developer page
is the one way to get them again. The feed itself has no samples at all.

## The pictures of an entry

A list entry and a content entry keep up to three pictures in `images`, and the
first one is the cover. That cover is what the card shows in every view mode,
what the star keeps, and what the favorites row shows; the detail page shows
the whole set with a thumbnail strip under it. An entry with no picture falls
back to the icon of its surface, so a card is never empty. The profile keeps
its own set, five at most, with one of them marked as the main picture.

A picture is read from the file input, checked against the three accepted
image types in `core/validation.js`, and shrunk to a 900px side before it is
stored: `localStorage` holds about five megabytes, and one phone photo is most
of that.

## The data is shown as it is

- 91 of 172 projects have an `end_date` before their `start_date`. The feed
  shows both dates rather than a negative duration.
- The ERP mock does not link tasks to projects: a task row has no project
  reference, so the feed shows the task and the employee it is assigned to.
- Hacker News answers one story per request: the feed reads the top-stories
  list once, then the first twenty items in parallel.
- Product pictures are served by `cdn.dummyjson.com` and user pictures by
  `dummyjson.com`, so those cards need a connection even from disk.

## Scripts

```bash
npm run build        # SCSS and Tailwind into public/css
npm run serve        # http-server on :5173
npm run test:i18n    # the two dictionaries agree, and every key used exists
npm run test:profile # profile view/edit, save/cancel, reload and responsive layout
npm run test:images  # entry pictures: the samples, a real upload, the card in
                     # all three view modes, the detail page, reload, the star,
                     # the favorites row, and removing a picture
npm run test:e2e     # 94 browser checks: sixteen pages, the gate, registration,
                     # sign-in, six feed sources, create/edit/reload in Lists and
                     # Content, three view modes, suspend, favorites on both
                     # surfaces, the developer gate, EN/FR, theme, accent, rows,
                     # the sign-out row, and a clean console
npm run shots        # regenerate the screenshots into screenshots/
npm run docs         # rewrite the Used by lines and CODE-MAP.md
npm run docs:check   # fail if a doc comment or a map link is stale
```

`test:e2e` and `shots` drive headless Chrome against the live APIs, so both
need a network connection and a Chrome binary (they look at
`/usr/bin/google-chrome`, or at the path in the `CHROME` environment variable).
`test:i18n`, `test:profile` and `test:images` need nothing: they run against
the local pages only.

## Finding your way around the code

[**CODE-MAP.md**](CODE-MAP.md) is the map: the folders, the pages and the script
order each one loads, every file with a table of its functions, and the
third-party and generated files that are deliberately not annotated. It covers
443 named symbols (401 functions and 42 classes), plus 387 anonymous callbacks,
across 58 source files and 16 pages. Open it first when you are looking for
where something happens.

Every function also carries a comment above it with two things: what it is for, and where it is used.

```js
/**
 * The picture an item shows: a feed item carries one, an entry carries up to three and the first is its
 * cover. Reading only `image` left every entry without a picture on the lists, the stars and the
 * favorites page.
 * Used by: public/js/views/item-view.js:78 (ItemView.picture())
 */
static picture(item) {
  return item.image ?? item.images?.[0] ?? '';
}
```

The `Used by:` line names real call sites with their file and line, so it can be clicked. It says
when the function is a hook a base class calls (`this.mount()`), when it is handed over as a
callback, when it is only reached through a variable whose type cannot be checked, and when nothing
in the project calls it at all.

Line numbers move as the code changes, so the links are generated rather than typed:

```bash
npm run docs:check   # lists every comment or map link whose line no longer holds the symbol
npm run docs         # rewrites them, in the code and in CODE-MAP.md
```

## Scope and limits

- There is no server and no API of its own. The account, the records and the
  preferences are this browser's `localStorage`, so another browser starts
  empty, and "delete account data" wipes the account with them.
- The sign-in gate and the developer unlock are interface gates, not a security
  boundary. Everything runs in the browser, and the developer page says so.
- The six feeds belong to other people. They can be slow, rate-limited or
  change shape, and the app reports that instead of showing a cached copy as
  live.
- `bootstrap` and `jquery` are listed in `package.json` and vendored in
  `public/vendor/`, but no page links them: the interface is the project's own
  SCSS plus Tailwind utilities.

## Credits

Data from DummyJSON, the databasesample ERP mock, Hacker News and
example-data.com. Icons from Material Icons, Font Awesome and Bootstrap Icons.
The interface font stack starts at Inter and falls back to the system font; the
Material Symbols icon font is self-hosted in `public/vendor/fonts/`.
