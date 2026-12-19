// ============================================================
// js/pages/my-feeds.js — the owner's own feed entries
//
// The other half of Feeds: what the owner posts themselves, in the same shape
// as a feed item so the two read alike, with add, edit and delete. Entries
// live in the account's own store (core/entries-store.js, collection 'mine').
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const {
    BasePage,
    Entries,
    EntryForm,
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
   * The owner's own feed items: the entries they wrote by hand, in the same card view as the read-only feeds.
   * Used by: public/js/pages/my-feeds.js:160 (MyFeedsPage (passed as a value))
   */
  class MyFeedsPage extends BasePage {
    #query = "";
    #page = 1;

    /**
     * Sets up the item host and the view switch, then paints.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    async mount() {
      this.host = qs("[data-items]");
      // Anonymous onChange handler of an element, inside MyFeedsPage.mount.
      ViewSwitch.mount(qs("[data-view-switch]"), {
        section: "feeds",
        onChange: () => this.render(),
      });
      this.render();
    }

    /**
     * The stars, the create button, the search box and the pager.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      Star.bind(this.root);

      // Anonymous click listener on qs('[data-new]'), inside MyFeedsPage.bind.
      qs("[data-new]").addEventListener("click", () => this.#create());

      // Anonymous callback passed to debounce(), inside MyFeedsPage.bind.
      qs("[data-search]").addEventListener(
        "input",
        debounce((event) => {
          this.#query = event.target.value.trim().toLowerCase();
          this.#page = 1;
          this.render();
        }, 200),
      );

      // One listener for every row: the items are rebuilt, the listener is not
      // Anonymous click listener on this.root, inside MyFeedsPage.bind.
      this.root.addEventListener("click", (event) => {
        const edit = event.target.closest("[data-edit]");
        if (edit) return this.#edit(edit.dataset.edit);
        const remove = event.target.closest("[data-delete]");
        if (remove) this.#remove(remove.dataset.delete);
        return null;
      });

      // Anonymous callback passed to onStep(), inside MyFeedsPage.bind.
      Table.onStep(qs("[data-pager]"), (step) => {
        this.#page += step;
        this.render();
      });
    }

    /**
     * Opens the entry form for a new My Feeds item and repaints after it is saved.
     * Used by: public/js/pages/my-feeds.js:45 (this.#create()), public/js/pages/my-feeds.js:149 (this.#create())
     */
    #create() {
      // Anonymous onSaved handler of an element, inside MyFeedsPage.#create.
      EntryForm.open({ collection: "mine", onSaved: () => this.render() });
    }

    /**
     * Opens the entry form for one item and repaints after it is saved.
     * Used by: public/js/pages/my-feeds.js:58 (this.#edit())
     */
    #edit(id) {
      const entry = Entries.get("mine", id);
      // Anonymous onSaved handler of an element, inside MyFeedsPage.#edit.
      if (entry)
        EntryForm.open({
          collection: "mine",
          entry,
          onSaved: () => this.render(),
        });
    }

    /**
     * Confirms, then deletes one item and repaints.
     * Used by: public/js/pages/my-feeds.js:60 (this.#remove())
     */
    #remove(id) {
      const entry = Entries.get("mine", id);
      if (!entry) return;
      Modal.open({
        title: t("entries.deleteTitle"),
        body: el("p", {}, t("entries.deleteText", { name: entry.title })),
        actions: [
          // Anonymous onClick handler of a button, inside MyFeedsPage.#remove.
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
              // Anonymous onClick handler of a button, inside MyFeedsPage.#remove.
              onClick: () => {
                Entries.remove("mine", id);
                DB.Favorites.remove({ type: "entry", source: "mine", id });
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
     * Paints one page of the owner's items, filtered by the search box, plus the pager.
     * Used by: public/js/pages/my-feeds.js:33 (this.render()), public/js/pages/my-feeds.js:34 (this.render()), public/js/pages/my-feeds.js:51 (this.render()), public/js/pages/my-feeds.js:67 (this.render()), +3 more in docs/CODE-MAP.md
     */
    render() {
      // Anonymous per-item callback for Entries.map(), inside MyFeedsPage.render.
      const all = Entries.all("mine").map((entry) => ({
        ...entry,
        collection: "mine",
      }));
      const visible = this.#query
        ? // Anonymous per-item callback for all.filter(), inside MyFeedsPage.render.
          all.filter((entry) =>
            `${entry.title} ${entry.description}`
              .toLowerCase()
              .includes(this.#query),
          )
        : all;

      const page = Table.slice(visible, this.#page, Prefs.pageSize);
      this.#page = page.page;

      ItemView.paint(this.host, page.rows, {
        mode: Prefs.view("feeds"),
        // Anonymous actions handler of an element, inside MyFeedsPage.render.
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
          icon: "edit_note",
          title: t("mine.empty"),
          text: t("mine.emptyHint"),
          // Anonymous onClick handler of a button, inside MyFeedsPage.render.
          action: el(
            "button",
            { class: "db-btn", type: "button", onClick: () => this.#create() },
            t("mine.new"),
          ),
        }),
      });

      const pager = qs("[data-pager]");
      pager.hidden = page.total === 0;
      qs("[data-count]").textContent = t("mine.count", { count: page.total });
      Table.paint(pager, page);
    }
  }

  BasePage.boot(MyFeedsPage);
})();
