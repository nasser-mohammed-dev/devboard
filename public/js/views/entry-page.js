// ============================================================
// js/views/entry-page.js — the page Lists and Content share
//
// Both surfaces are the same page: a title row with a create button, a search
// box, a category filter, the view switch, the items and a pager. Only the
// collection and the detail page differ, so each page file is a two-line
// subclass and this class holds the behaviour.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const {
    BasePage,
    Entries,
    EntryForm,
    Favorites,
    ItemView,
    Modal,
    Prefs,
    Star,
    Table,
    Toast,
    ViewSwitch,
    debounce,
    el,
    qs,
    t,
  } = DB;

  /**
   * The page Lists and Content share: a title row, a create button, search, the category filter, the view
   * switch, the items and a pager.
   * Used by: public/js/views/entry-page.js:213 (EntryPage (from DB))
   */
  class EntryPage extends BasePage {
    #query = "";
    #kind = "";
    #page = 1;

    /**
     * Takes the collection it shows and the detail page its cards link to.
     * Used by: public/js/pages/content.js:25 (super() from a EntryPage subclass), public/js/pages/lists.js:26 (super() from a EntryPage subclass)
     */
    constructor(collection, detailPage) {
      super();
      this.collection = collection;
      this.detailPage = detailPage;
    }

    /**
     * Sets up the item host, the category filter and the view switch, then paints.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    async mount() {
      this.host = qs("[data-items]");
      this.renderKinds();
      // Anonymous onChange handler of an element, inside EntryPage.mount.
      ViewSwitch.mount(qs("[data-view-switch]"), {
        section: this.collection,
        onChange: () => this.render(),
      });
      this.render();
    }

    /**
     * The stars, the create button, the search box, the category filter, the pager and every card action.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      Star.bind(this.root);

      // Anonymous click listener on qs('[data-new]'), inside EntryPage.bind.
      qs("[data-new]").addEventListener("click", () => this.#create());

      // Anonymous callback passed to debounce(), inside EntryPage.bind.
      qs("[data-search]").addEventListener(
        "input",
        debounce((event) => {
          this.#query = event.target.value.trim().toLowerCase();
          this.#page = 1;
          this.render();
        }, 200),
      );

      // Anonymous change listener on qs('[data-kind]'), inside EntryPage.bind.
      qs("[data-kind]").addEventListener("change", (event) => {
        this.#kind = event.target.value;
        this.#page = 1;
        this.render();
      });

      // Anonymous click listener on this.root, inside EntryPage.bind.
      this.root.addEventListener("click", (event) => {
        const edit = event.target.closest("[data-edit]");
        if (edit) return this.#edit(edit.dataset.edit);
        const remove = event.target.closest("[data-delete]");
        if (remove) this.#remove(remove.dataset.delete);
        return null;
      });

      // Anonymous callback passed to onStep(), inside EntryPage.bind.
      Table.onStep(qs("[data-pager]"), (step) => {
        this.#page += step;
        this.render();
      });
    }

    /**
     * The category filter: every kind of this surface, plus "All"
     * Used by: public/js/views/entry-page.js:45 (this.renderKinds())
     */
    renderKinds() {
      const select = qs("[data-kind]");
      select.append(
        el("option", { value: "" }, t("common.all")),
        // Anonymous per-item callback for ...Entries.map(), inside EntryPage.renderKinds.
        ...Entries.kinds(this.collection).map((kind) =>
          el("option", { value: kind }, t(`${this.collection}.kind.${kind}`)),
        ),
      );
    }

    /**
     * Opens the entry form for a new entry and repaints after it is saved.
     * Used by: public/js/views/entry-page.js:59 (this.#create()), public/js/views/entry-page.js:201 (this.#create())
     */
    #create() {
      // Anonymous onSaved handler of an element, inside EntryPage.#create.
      EntryForm.open({
        collection: this.collection,
        onSaved: () => this.render(),
      });
    }

    /**
     * Opens the entry form for one entry and repaints after it is saved.
     * Used by: public/js/views/entry-page.js:78 (this.#edit())
     */
    #edit(id) {
      const entry = Entries.get(this.collection, id);
      // Anonymous onSaved handler of an element, inside EntryPage.#edit.
      if (entry)
        EntryForm.open({
          collection: this.collection,
          entry,
          onSaved: () => this.render(),
        });
    }

    /**
     * Confirms, then deletes one entry and repaints.
     * Used by: public/js/views/entry-page.js:80 (this.#remove())
     */
    #remove(id) {
      const entry = Entries.get(this.collection, id);
      if (!entry) return;
      Modal.open({
        title: t("entries.deleteTitle"),
        body: el("p", {}, t("entries.deleteText", { name: entry.title })),
        actions: [
          // Anonymous onClick handler of a button, inside EntryPage.#remove.
          el(
            "button",
            {
              class: "db-btn db-btn--ghost",
              type: "button",
              onClick: () => Modal.close(),
            },
            t("common.cancel"),
          ),
          el(
            "button",
            {
              class: "db-btn db-btn--danger",
              type: "button",
              dataset: { confirmDelete: id },
              // Anonymous onClick handler of a button, inside EntryPage.#remove.
              onClick: () => {
                Entries.remove(this.collection, id);
                Favorites.remove({
                  type: "entry",
                  source: this.collection,
                  id,
                });
                Modal.close();
                Toast.success(t("toast.entryDeleted"));
                this.render();
              },
            },
            t("entries.deleteConfirm"),
          ),
        ],
      });
    }

    /**
     * The entries matching the search text and the chosen category.
     * Used by: public/js/views/entry-page.js:174 (this.#visible())
     */
    #visible() {
      return (
        Entries.all(this.collection)
          // Anonymous per-item callback for the list.map(), inside EntryPage.#visible.
          .map((entry) => ({ ...entry, collection: this.collection }))
          // Anonymous per-item callback for the list.filter(), inside EntryPage.#visible.
          .filter((entry) => !this.#kind || entry.category === this.#kind)
          // Anonymous per-item callback for the list.filter(), inside EntryPage.#visible.
          .filter(
            (entry) =>
              !this.#query ||
              `${entry.title} ${entry.bio} ${entry.description}`
                .toLowerCase()
                .includes(this.#query),
          )
      );
    }

    /**
     * Paints one page of entries and the pager.
     * Used by: public/js/views/entry-page.js:47 (this.render()), public/js/views/entry-page.js:48 (this.render()), public/js/views/entry-page.js:65 (this.render()), public/js/views/entry-page.js:72 (this.render()), +4 more in docs/CODE-MAP.md
     */
    render() {
      const page = Table.slice(this.#visible(), this.#page, Prefs.pageSize);
      this.#page = page.page;

      ItemView.paint(this.host, page.rows, {
        mode: Prefs.view(this.collection),
        // Anonymous hrefFor handler of an element, inside EntryPage.render.
        hrefFor: (entry) =>
          `${this.detailPage}?id=${encodeURIComponent(entry.id)}`,
        // Anonymous actions handler of an element, inside EntryPage.render.
        actions: (entry) => [
          el(
            "button",
            {
              class: "db-btn db-btn--ghost db-btn--icon",
              type: "button",
              dataset: { edit: entry.id },
              attrs: {
                "aria-label": t("common.edit"),
                title: t("common.edit"),
              },
            },
            el("span", { class: "material-icons" }, "edit"),
          ),
          el(
            "button",
            {
              class: "db-btn db-btn--ghost db-btn--icon",
              type: "button",
              dataset: { delete: entry.id },
              attrs: {
                "aria-label": t("common.delete"),
                title: t("common.delete"),
              },
            },
            el("span", { class: "material-icons" }, "delete"),
          ),
        ],
        empty: this.stateBlock({
          icon: "view_quilt",
          title: t(`${this.collection}.empty`),
          text: t(`${this.collection}.emptyHint`),
          // Anonymous onClick handler of a button, inside EntryPage.render.
          action: el(
            "button",
            { class: "db-btn", type: "button", onClick: () => this.#create() },
            t(`${this.collection}.new`),
          ),
        }),
      });

      const pager = qs("[data-pager]");
      pager.hidden = page.total === 0;
      qs("[data-count]").textContent = t(`${this.collection}.count`, {
        count: page.total,
      });
      Table.paint(pager, page);
    }
  }

  Object.assign(DB, { EntryPage });
})();
