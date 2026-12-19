# DevBoard — a small business dashboard with a publishing surface

Sixteen pages in plain JavaScript: a read-only feed of six public sources, the
owner's own lists, content, feed entries and team, a profile, favorites, the
settings and a gated developer page. No framework, no bundler, and no build
step needed to look at it.

- **Open it**: double-click `public/index.html`, or `npm install && npm run build && npm run serve`.
- **Languages**: English and French, switched on the settings page and remembered.
- **Theme and accent**: light or dark, and one of five accents.
- **Everything the owner creates** lives in `localStorage`, per account.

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
| `profile.html` | Account data and up to five pictures, one of them the main one |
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
| Tech | `https://hacker-news.firebaseio.com/v0/topstories.json` then `/v0/item/{id}.json` | The first 20 stories: title, author, score, comments, link |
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
tests/             e2e.mjs (94 browser checks), i18n-coverage.mjs (dictionary parity)
tools/             screenshots.mjs
screenshots/       the set shipped with this project
build_pages.py     writes the sixteen HTML files from one template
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
npm run test:e2e     # 94 browser checks: sixteen pages, the gate, registration,
                     # sign-in, six feed sources, create/edit/reload in Lists and
                     # Content, three view modes, suspend, favorites on both
                     # surfaces, the developer gate, EN/FR, theme, accent, rows,
                     # the sign-out row, and a clean console
npm run shots        # regenerate the screenshots into screenshots/
```

`test:e2e` and `shots` drive headless Chrome against the live APIs, so both
need a network connection. `npm run test:i18n` needs nothing.

## Credits

Data from DummyJSON, the databasesample ERP mock, Hacker News and
example-data.com. Icons from Material Icons, Font Awesome and Bootstrap Icons.
Fonts are open-source families served from `public/vendor/`.
