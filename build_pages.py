import pathlib

HEAD = """<!DOCTYPE html>
<html lang="en" dir="ltr" data-title-key="{title_key}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} · DevBoard</title>
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preconnect" href="https://cdnjs.cloudflare.com">
  <link rel="preconnect" href="https://cdn.jsdelivr.net">
  <link rel="stylesheet" href="https://fonts.googleapis.com/icon?family=Material+Icons">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
  <link rel="stylesheet" href="vendor/fonts/fonts.css">
{css}
  <script>
    // The only inline script in a page: it reads the saved theme, accent and
    // language and puts them on <html> before the first paint, so the page never
    // flashes the wrong theme. Everything else lives in js/ and is loaded below.
    // Anonymous module body: runs before the page is painted.
    (function () {{
      var theme = localStorage.getItem('devboard:theme') === 'dark' ? 'dark' : 'light';
      var lang = localStorage.getItem('devboard:lang') === 'fr' ? 'fr' : 'en';
      var accent = localStorage.getItem('devboard:accent') || 'indigo';
      document.documentElement.dataset.accent = accent;
      document.documentElement.dataset.theme = theme;
      document.documentElement.dataset.bsTheme = theme;
      document.documentElement.lang = lang;
    }})();
  </script>
</head>
<body{body_attrs}>
  <a class="db-skip" href="#main-content">Skip to content</a>

  <div class="db-shell">
    <!-- The sidebar and the header are built by js/core/layout.js -->
    <aside class="db-sidebar"></aside>
    <div class="db-shell__main">
      <header class="db-header"></header>
      <main class="db-page" id="main-content" data-page-body>
{main}
      </main>
    </div>
    <div class="db-backdrop"></div>
  </div>

{scripts}
</body>
</html>
"""

# The shared layer, in dependency order: the i18n dictionaries, the DOM
# helpers, the two API clients, the seed, the stores, the components, the
# shell, and last the base class every page extends.
SCRIPTS = [
    'js/i18n/en.js', 'js/i18n/fr.js', 'js/i18n/i18n.js',
    'js/core/utils.js', 'js/core/format.js', 'js/core/validation.js',
    'js/core/api-client.js', 'js/core/erp-client.js', 'js/core/dummy-client.js',
    'js/core/feeds-client.js', 'js/core/people.js',
    'js/core/auth.js', 'js/core/pictures.js',
    'js/core/demo-data.js', 'js/core/entries-store.js', 'js/core/team-store.js',
    'js/core/favorites-store.js',
    'js/core/settings.js', 'js/core/theme.js', 'js/core/toast.js', 'js/core/modal.js',
    'js/core/table.js', 'js/core/rating.js', 'js/core/view-switch.js', 'js/core/picker.js',
    'js/core/star.js', 'js/core/nav.js', 'js/core/account-menu.js', 'js/core/layout.js',
    'js/core/base-page.js',
]

AUTH = ' data-requires-auth="true"'


# Wraps a page body in the shell every page shares: head, sidebar, header and the closing tags.
# Used by: build_pages.py:76 (page()), build_pages.py:147 (page()), build_pages.py:160 (page()), build_pages.py:171 (page()), +13 more in docs/CODE-MAP.md
def page(name, title, title_key, main, body_attrs='', extra_head='', before=(), after=(),
         jquery=False, script=None):
    """One page file. `before` loads ahead of the page script, `after` behind it."""
    css = '  <link rel="stylesheet" href="css/main.css">\n  <link rel="stylesheet" href="css/tailwind.css">' + extra_head
    scripts = [f'  <script defer src="{src}"></script>' for src in SCRIPTS]
    scripts.extend(f'  <script defer src="{src}"></script>' for src in before)
    if jquery:
        scripts.append('  <script src="vendor/jquery/jquery.min.js"></script>')
    scripts.append(f'  <script defer src="js/pages/{script or name}.js"></script>')
    scripts.extend(f'  <script defer src="{src}"></script>' for src in after)
    html = HEAD.format(title=title, title_key=title_key, css=css, main=main,
                       body_attrs=body_attrs, scripts='\n'.join(scripts))
    pathlib.Path(f'public/{name}.html').write_text(html)


# The page head: title, fonts, the two stylesheets and the inline script that applies the saved theme and
# language before the first paint.
# Used by: build_pages.py:94 (head()), build_pages.py:107 (head()), build_pages.py:150 (head()), build_pages.py:200 (head()), +1 more in docs/CODE-MAP.md
def head(key, sub):
    return f"""        <div class="db-page__head">
          <h1 class="db-page__title" data-i18n="{key}">{key}</h1>
          <p class="db-page__subtitle" data-i18n="{sub}">{sub}</p>
        </div>"""


# The title row at the top of a page: heading, subtitle and the optional action button.
# Used by: build_pages.py:103 (head_row()), build_pages.py:164 (head_row()), build_pages.py:179 (head_row())
def head_row(title_key, sub_key, action_key):
    """A page head with the create button on its right"""
    return f"""        <div class="db-entries__head">
{head(title_key, sub_key)}
          <button class="db-btn" type="button" data-new>
            <span class="material-icons">add</span><span data-i18n="{action_key}">{action_key}</span>
          </button>
        </div>"""


# The search box of a toolbar.
# Used by: build_pages.py:115 (search()), build_pages.py:155 (search()), build_pages.py:166 (search()), build_pages.py:181 (search()), +1 more in docs/CODE-MAP.md
def search(key):
    return f"""          <label class="db-toolbar__search">
            <span class="material-icons">search</span>
            <input class="db-input" type="search" data-search data-i18n-placeholder="{key}" placeholder="{key}">
          </label>"""


# The pager under a list: the total, previous, the page number and next.
# Used by: build_pages.py:124 (pager()), build_pages.py:159 (pager()), build_pages.py:170 (pager()), build_pages.py:186 (pager()), +1 more in docs/CODE-MAP.md
def pager():
    return """        <div class="db-pager" data-pager>
          <p class="db-pager__total" data-count></p>
          <div class="db-pager__controls">
            <button class="db-btn db-btn--ghost db-btn--sm" type="button" data-pager-prev>
              <span class="material-icons">chevron_left</span><span data-i18n="common.prev">common.prev</span>
            </button>
            <p class="db-pager__page" data-pager-page></p>
            <button class="db-btn db-btn--ghost db-btn--sm" type="button" data-pager-next>
              <span data-i18n="common.next">common.next</span><span class="material-icons">chevron_right</span>
            </button>
          </div>
        </div>"""


# The host a page paints its items into, plus the view switch that decides grid or list.
# Used by: build_pages.py:141 (items_block()), build_pages.py:159 (items_block()), build_pages.py:170 (items_block()), build_pages.py:186 (items_block())
def items_block():
    return """        <section class="db-items db-items--grid" data-items aria-live="polite"></section>"""


# ---------- dashboard: the page script builds every box ----------
page('index', 'Dashboard', 'nav.dashboard', '', script='dashboard')

# ---------- feeds: six sources, read only ----------
feeds_main = head('feeds.title', 'feeds.subtitle') + """
        <div class="db-sources" data-sources role="group"></div>
        <p class="db-source-note" data-source-note></p>

        <div class="db-toolbar">
""" + search('feeds.search') + """
          <div class="db-viewswitch" data-view-switch></div>
          <span class="db-toolbar__count" data-count></span>
        </div>
""" + items_block() + "\n" + pager()
page('feeds', 'Feeds', 'nav.feeds', feeds_main,
     before=['js/views/item-view.js'], script='feeds')

# ---------- my-feeds: the owner's own feed entries ----------
my_feeds_main = head_row('mine.title', 'mine.subtitle', 'mine.new') + """
        <div class="db-toolbar">
""" + search('feeds.search') + """
          <div class="db-viewswitch" data-view-switch></div>
          <span class="db-toolbar__count" data-count></span>
        </div>
""" + items_block() + "\n" + pager()
page('my-feeds', 'Your feeds', 'nav.myFeeds', my_feeds_main, body_attrs=AUTH,
     before=['js/views/item-view.js', 'js/views/entry-form.js'], script='my-feeds')


# ---------- lists and content: one shape, two collections ----------
# The body of a category page such as Lists or Content: title row, toolbar, items and pager.
# Used by: build_pages.py:177 (category_main()), build_pages.py:189 (category_main()), build_pages.py:191 (category_main())
def category_main(collection):
    return head_row(f'{collection}.title', f'{collection}.subtitle', f'{collection}.new') + """
        <div class="db-toolbar">
""" + search('feeds.search') + f"""
          <select class="db-select db-select--auto" data-kind data-i18n-aria-label="form.category"></select>
          <div class="db-viewswitch" data-view-switch></div>
          <span class="db-toolbar__count" data-count></span>
        </div>
""" + items_block() + "\n" + pager()


page('lists', 'Lists', 'nav.lists', category_main('lists'), body_attrs=AUTH,
     before=['js/views/item-view.js', 'js/views/entry-form.js', 'js/views/entry-page.js'], script='lists')
page('content', 'Content', 'nav.content', category_main('content'), body_attrs=AUTH,
     before=['js/views/item-view.js', 'js/views/entry-form.js', 'js/views/entry-page.js'], script='content')

# ---------- the two detail pages: the script builds the whole page ----------
DETAIL = ['js/views/item-view.js', 'js/views/entry-form.js', 'js/views/entry-detail.js']
page('list-item', 'List entry', 'nav.lists', '', body_attrs=AUTH, before=DETAIL, script='list-item')
page('content-item', 'Content entry', 'nav.content', '', body_attrs=AUTH, before=DETAIL, script='content-item')

# ---------- users: the people of the feed ----------
users_main = head('users.title', 'users.subtitle') + """
        <div class="db-toolbar">
""" + search('users.search') + """
          <span class="db-toolbar__count" data-count></span>
        </div>

        <div class="db-table-wrap">
          <table class="db-table">
            <thead>
              <tr>
                <th scope="col" data-i18n="users.name">users.name</th>
                <th scope="col" data-i18n="users.email">users.email</th>
                <th scope="col" data-i18n="users.category">users.category</th>
                <th scope="col" data-i18n="users.section">users.section</th>
                <th scope="col"><span class="visually-hidden" data-i18n="common.actions">common.actions</span></th>
              </tr>
            </thead>
            <tbody data-rows></tbody>
          </table>
        </div>
""" + pager()
page('users', 'Users', 'nav.users', users_main, script='users')

# ---------- team and one member: the scripts build the pages ----------
page('team', 'Team', 'nav.team', '', body_attrs=AUTH,
     before=['js/views/team-form.js'], script='team')
page('team-member', 'Team member', 'nav.team', '', body_attrs=AUTH,
     before=['js/views/team-form.js'], script='team-member')

# ---------- favorites, profile, developer tools ----------
page('favorites', 'Favorites', 'nav.favorites', '', body_attrs=AUTH, script='favorites')
page('profile', 'Profile', 'nav.profile', '', body_attrs=AUTH, script='profile')
page('devtools', 'Developer tools', 'nav.devtools', '', body_attrs=AUTH, script='devtools')


# One settings row: a label, a description and the element the page paints the control into.
# Used by: build_pages.py:236 (setting()), build_pages.py:249 (setting()), build_pages.py:250 (setting()), build_pages.py:251 (setting()), +4 more in docs/CODE-MAP.md
def setting(key, hint, control, extra=''):
    return f"""          <section class="db-card db-setting" data-setting="{control}"{extra}>
            <div class="db-setting__head">
              <h2 class="db-setting__title" data-i18n="{key}">{key}</h2>
              <p class="db-setting__hint" data-i18n="{hint}">{hint}</p>
            </div>
            <div class="db-setting__control" data-control="{control}"></div>
          </section>"""


settings_main = head('settings.title', 'settings.subtitle') + """
        <div class="db-settings">
""" + setting('settings.language', 'settings.languageHint', 'language') + "\n" + \
    setting('settings.theme', 'settings.themeHint', 'theme') + "\n" + \
    setting('settings.accent', 'settings.accentHint', 'accent') + "\n" + \
    setting('settings.rows', 'settings.rowsHint', 'rows', ' data-account-only') + "\n" + \
    setting('settings.viewFeeds', 'settings.viewFeedsHint', 'view-feeds') + "\n" + \
    setting('settings.viewLists', 'settings.viewListsHint', 'view-lists') + "\n" + \
    setting('settings.viewContent', 'settings.viewContentHint', 'view-content') + """
          <section class="db-card db-setting db-setting--danger" data-setting="delete" data-account-only>
            <div class="db-setting__head">
              <h2 class="db-setting__title" data-i18n="settings.delete">settings.delete</h2>
              <p class="db-setting__hint" data-i18n="settings.deleteHint">settings.deleteHint</p>
            </div>
            <div class="db-setting__control">
              <button class="db-btn db-btn--danger" type="button" data-action="delete-data" data-i18n="settings.deleteButton">settings.deleteButton</button>
            </div>
          </section>
          <section class="db-card db-setting" data-setting="devtools">
            <div class="db-setting__head">
              <h2 class="db-setting__title" data-i18n="settings.devtools">settings.devtools</h2>
              <p class="db-setting__hint" data-i18n="settings.devtoolsHint">settings.devtoolsHint</p>
            </div>
            <div class="db-setting__control">
              <a class="db-btn db-btn--ghost" href="devtools.html" data-devtools-link>
                <span class="material-icons">build</span><span data-i18n="settings.devtoolsOpen">settings.devtoolsOpen</span>
              </a>
            </div>
          </section>
        </div>

        <div class="db-settings__end">
          <section class="db-card db-setting" data-setting="signout">
            <div class="db-setting__head">
              <h2 class="db-setting__title" data-i18n="settings.signout">settings.signout</h2>
              <p class="db-setting__hint" data-i18n="settings.signoutHint">settings.signoutHint</p>
            </div>
            <div class="db-setting__control">
              <button class="db-btn db-btn--ghost" type="button" data-action="signout" data-signout-row>
                <span class="material-icons">logout</span><span data-i18n="settings.signoutButton">settings.signoutButton</span>
              </button>
            </div>
          </section>
        </div>"""
page('settings', 'Settings', 'nav.settings', settings_main, script='settings')

# ---------- login and register: the scripts build the whole form ----------
page('login', 'Sign in', 'common.signin', '', script='login')
page('register', 'Create an account', 'register.title', '', script='register')

print('pages written:', len(list(pathlib.Path('public').glob('*.html'))))
