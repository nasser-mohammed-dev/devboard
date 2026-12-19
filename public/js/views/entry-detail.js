// ============================================================
// js/views/entry-detail.js — the detail page Lists and Content share
//
// One entry by id, read from the account's own store: the gallery of up to
// three pictures, the title, the category, the price when the surface has one,
// the description and the two optional fields. Edit and delete live here as
// well, so a detail page is a real page and not a dead end.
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
    Star,
    Toast,
    clearNode,
    currency,
    date,
    el,
    qs,
    t,
  } = DB;

  /**
   * The detail page Lists and Content share: one entry with its pictures, its facts and its actions.
   * Used by: public/js/views/entry-detail.js:191 (EntryDetailPage (from DB))
   */
  class EntryDetailPage extends BasePage {
    /**
     * Takes the collection and the list page to go back to.
     * Used by: public/js/pages/content-item.js:24 (super() from a EntryDetailPage subclass), public/js/pages/list-item.js:24 (super() from a EntryDetailPage subclass)
     */
    constructor(collection, listPage) {
      super();
      this.collection = collection;
      this.listPage = listPage;
    }

    /**
     * Reads the entry id from the query string, finds the entry and paints it, or shows a not-found state.
     * Used by: public/js/views/entry-detail.js:84 (this.mount()), public/js/core/base-page.js:41 (this.mount() (override))
     */
    mount() {
      const id = new URLSearchParams(window.location.search).get("id");
      this.entry = id ? Entries.get(this.collection, id) : null;
      if (!this.entry) {
        clearNode(this.root).append(
          el(
            "a",
            { class: "db-detail__back", href: this.listPage },
            el("span", { class: "material-icons" }, "arrow_back"),
            t("entries.back"),
          ),
          this.stateBlock({
            icon: "search_off",
            title: t("entries.notFound"),
            text: t("entries.notFoundHint"),
            action: el(
              "a",
              { class: "db-btn db-btn--ghost", href: this.listPage },
              t("entries.back"),
            ),
          }),
        );
        return;
      }
      this.render();
    }

    /**
     * The stars, the edit and delete buttons and the gallery.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      Star.bind(this.root);

      // Anonymous click listener on this.root, inside EntryDetailPage.bind.
      this.root.addEventListener("click", (event) => {
        const thumb = event.target.closest("[data-thumb]");
        if (thumb) {
          qs("[data-main]").src = thumb.dataset.thumb;
          for (const button of this.root.querySelectorAll("[data-thumb]")) {
            button.classList.toggle("is-active", button === thumb);
          }
          return;
        }
        if (event.target.closest("[data-edit]")) this.#edit();
        if (event.target.closest("[data-delete]")) this.#remove();
      });
    }

    /**
     * Opens the entry form for this entry and repaints after it is saved.
     * Used by: public/js/views/entry-detail.js:73 (this.#edit())
     */
    #edit() {
      // Anonymous onSaved handler of an element, inside EntryDetailPage.#edit.
      EntryForm.open({
        collection: this.collection,
        entry: this.entry,
        onSaved: () => this.mount(),
      });
    }

    /**
     * Confirms, then deletes the entry and returns to the list page.
     * Used by: public/js/views/entry-detail.js:74 (this.#remove())
     */
    #remove() {
      Modal.open({
        title: t("entries.deleteTitle"),
        body: el("p", {}, t("entries.deleteText", { name: this.entry.title })),
        actions: [
          // Anonymous onClick handler of a button, inside EntryDetailPage.#remove.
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
              dataset: { confirmDelete: "" },
              // Anonymous onClick handler of a button, inside EntryDetailPage.#remove.
              onClick: () => {
                Entries.remove(this.collection, this.entry.id);
                Favorites.remove({
                  type: "entry",
                  source: this.collection,
                  id: this.entry.id,
                });
                Toast.success(t("toast.entryDeleted"));
                window.location.href = this.listPage;
              },
            },
            t("entries.deleteConfirm"),
          ),
        ],
      });
    }

    /**
     * The picture gallery, with the main picture first.
     * Used by: public/js/views/entry-detail.js:169 (this.#gallery())
     */
    #gallery() {
      const images = this.entry.images ?? [];
      if (images.length === 0) {
        return el(
          "div",
          { class: "db-gallery" },
          el(
            "div",
            { class: "db-gallery__main db-item__media" },
            el(
              "span",
              { class: "db-item__icon material-icons" },
              ItemView.icon(this.entry),
            ),
          ),
        );
      }
      return el(
        "div",
        { class: "db-gallery" },
        el("img", {
          class: "db-gallery__main",
          src: images[0],
          alt: "",
          dataset: { main: "" },
        }),
        images.length > 1
          ? // Anonymous per-item callback for ...images.map(), inside EntryDetailPage.#gallery.
            el(
              "div",
              { class: "db-gallery__thumbs" },
              ...images.map((src, index) =>
                el(
                  "button",
                  {
                    class: `db-gallery__thumb${index === 0 ? " is-active" : ""}`,
                    type: "button",
                    dataset: { thumb: src },
                    attrs: {
                      "aria-label": t("entries.picture", { index: index + 1 }),
                    },
                  },
                  el("img", { src, alt: "" }),
                ),
              ),
            )
          : null,
      );
    }

    /**
     * The fact rows under the title: category, date, price and the rest of the entry's own fields.
     * Used by: public/js/views/entry-detail.js:179 (this.#facts())
     */
    #facts() {
      const rows = [
        {
          label: t("form.category"),
          value: t(`${this.collection}.kind.${this.entry.category}`),
        },
        this.entry.price
          ? { label: t("form.price"), value: currency(this.entry.price) }
          : null,
        this.entry.extra1
          ? { label: t("form.extra1"), value: this.entry.extra1 }
          : null,
        this.entry.extra2
          ? { label: t("form.extra2"), value: this.entry.extra2 }
          : null,
        { label: t("entries.updated"), value: date(this.entry.updatedAt) },
      ].filter(Boolean);

      // Anonymous per-item callback for ...rows.map(), inside EntryDetailPage.#facts.
      return el(
        "dl",
        { class: "db-detail__facts" },
        ...rows.map((row) =>
          el(
            "div",
            { class: "db-detail__fact" },
            el("dt", {}, row.label),
            el(
              "dd",
              {},
              /^https?:/i.test(row.value)
                ? el("a", { class: "db-link", href: row.value }, row.value)
                : row.value,
            ),
          ),
        ),
      );
    }

    /**
     * Paints the whole detail page.
     * Used by: public/js/views/entry-detail.js:53 (this.render())
     */
    render() {
      const item = { ...this.entry, collection: this.collection };
      clearNode(this.root).append(
        el(
          "a",
          { class: "db-detail__back", href: this.listPage },
          el("span", { class: "material-icons" }, "arrow_back"),
          t("entries.back"),
        ),
        el(
          "div",
          { class: "db-detail" },
          this.#gallery(),
          el(
            "div",
            {},
            el(
              "div",
              { class: "db-detail__meta" },
              el(
                "span",
                { class: "db-badge" },
                t(`${this.collection}.kind.${this.entry.category}`),
              ),
              el(
                "span",
                {},
                t("entries.updated") + " " + date(this.entry.updatedAt),
              ),
              Star.button(item),
            ),
            el("h1", { class: "db-detail__title" }, this.entry.title),
            this.entry.bio
              ? el("p", { class: "db-item__meta" }, this.entry.bio)
              : null,
            this.entry.price
              ? el(
                  "p",
                  { class: "db-detail__price" },
                  currency(this.entry.price),
                )
              : null,
            el("p", { class: "db-detail__text" }, this.entry.description),
            this.#facts(),
            el(
              "div",
              { class: "db-detail__actions" },
              el(
                "button",
                { class: "db-btn", type: "button", dataset: { edit: "" } },
                el("span", { class: "material-icons" }, "edit"),
                t("common.edit"),
              ),
              el(
                "button",
                {
                  class: "db-btn db-btn--danger",
                  type: "button",
                  dataset: { delete: "" },
                },
                el("span", { class: "material-icons" }, "delete"),
                t("common.delete"),
              ),
              el(
                "a",
                { class: "db-btn db-btn--ghost", href: this.listPage },
                t("entries.back"),
              ),
            ),
          ),
        ),
      );
    }
  }

  Object.assign(DB, { EntryDetailPage });
})();
