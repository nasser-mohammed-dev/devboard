// ============================================================
// js/pages/users.js — the users of the feed, and where each one came from
//
// Two sources put people in the feed: the DummyJSON users, and the ERP
// employees who own a project or hold a task. The table says, for every
// person, the category they belong to and the sections they were seen in.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const {
    BasePage,
    People,
    Prefs,
    Table,
    clearNode,
    debounce,
    el,
    initials,
    qs,
    t,
  } = DB;

  const SECTIONS = {
    users: "users.section.users",
    projects: "users.section.projects",
    tasks: "users.section.tasks",
  };

  /**
   * The users page: every person from the four feeds merged by email, searchable, with an expandable detail
   * row.
   * Used by: public/js/pages/users.js:160 (UsersPage (passed as a value))
   */
  class UsersPage extends BasePage {
    #query = "";
    #page = 1;
    #open = new Set();
    #people = [];

    /**
     * Loads the merged people list, then paints.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    async mount() {
      this.#people = await People.all();
      this.render();
    }

    /**
     * The search box and the pager, plus opening and closing a person's row.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      // Anonymous callback passed to debounce(), inside UsersPage.bind.
      qs("[data-search]").addEventListener(
        "input",
        debounce((event) => {
          this.#query = event.target.value.trim().toLowerCase();
          this.#page = 1;
          this.render();
        }, 200),
      );

      // One listener for every row button: the rows are rebuilt, this is not
      // Anonymous click listener on qs('[data-rows]'), inside UsersPage.bind.
      qs("[data-rows]").addEventListener("click", (event) => {
        const button = event.target.closest("[data-open]");
        if (!button) return;
        const id = button.dataset.open;
        if (this.#open.has(id)) this.#open.delete(id);
        else this.#open.add(id);
        this.render();
      });

      // Anonymous callback passed to onStep(), inside UsersPage.bind.
      Table.onStep(qs("[data-pager]"), (step) => {
        this.#page += step;
        this.render();
      });
    }

    /**
     * The people matching the search text, across name, email, city and section.
     * Used by: public/js/pages/users.js:85 (this.#visible())
     */
    #visible() {
      if (!this.#query) return this.#people;
      // Anonymous per-item callback for people.filter(), inside UsersPage.#visible.
      return this.#people.filter((person) =>
        `${person.name} ${person.email} ${person.city} ${person.category}`
          .toLowerCase()
          .includes(this.#query),
      );
    }

    /**
     * Paints one page of people and the pager.
     * Used by: public/js/pages/users.js:36 (this.render()), public/js/pages/users.js:48 (this.render()), public/js/pages/users.js:59 (this.render()), public/js/pages/users.js:65 (this.render())
     */
    render() {
      const page = Table.slice(this.#visible(), this.#page, Prefs.pageSize);
      this.#page = page.page;
      const body = qs("[data-rows]");

      if (page.rows.length === 0) {
        clearNode(body).append(
          el(
            "tr",
            {},
            el(
              "td",
              { attrs: { colspan: "5" } },
              this.stateBlock({ icon: "search_off", title: t("users.empty") }),
            ),
          ),
        );
      } else {
        const nodes = [];
        for (const person of page.rows) {
          nodes.push(this.row(person));
          if (this.#open.has(person.id)) nodes.push(this.panel(person));
        }
        clearNode(body).append(...nodes);
      }

      qs("[data-count]").textContent = t("users.count", { count: page.total });
      Table.paint(qs("[data-pager]"), page);
    }

    /**
     * One person's row, with the expand control.
     * Used by: public/js/pages/users.js:95 (this.row())
     */
    row(person) {
      const open = this.#open.has(person.id);
      return el(
        "tr",
        {},
        el(
          "td",
          {},
          el(
            "div",
            { class: "db-person" },
            el(
              "span",
              { class: "db-avatar db-avatar--sm" },
              el(
                "span",
                { class: "db-avatar__initials" },
                initials(person.name),
              ),
            ),
            el("span", {}, person.name),
          ),
        ),
        el(
          "td",
          {},
          el(
            "a",
            { class: "db-link", href: `mailto:${person.email}` },
            person.email,
          ),
        ),
        el("td", {}, el("span", { class: "db-badge" }, person.category || "—")),
        // Anonymous per-item callback for ...person.sections.map(), inside UsersPage.row.
        el(
          "td",
          {},
          ...person.sections.map((section) =>
            el(
              "span",
              { class: "db-badge" },
              t(SECTIONS[section] ?? "app.name"),
            ),
          ),
        ),
        el(
          "td",
          { class: "db-table__actions" },
          el(
            "button",
            {
              class: "db-btn db-btn--ghost db-btn--icon",
              type: "button",
              dataset: { open: person.id },
              attrs: {
                "aria-expanded": String(open),
                "aria-label": t(open ? "users.close" : "users.open"),
                title: t(open ? "users.close" : "users.open"),
              },
            },
            el(
              "span",
              { class: "material-icons" },
              open ? "expand_less" : "expand_more",
            ),
          ),
        ),
      );
    }

    /**
     * The row under the table row: where this person was seen, and what else we know
     * Used by: public/js/pages/users.js:96 (this.panel())
     */
    panel(person) {
      const facts = el(
        "dl",
        { class: "db-people__facts" },
        el("div", {}, el("dt", {}, t("users.name")), el("dd", {}, person.name)),
        el(
          "div",
          {},
          el("dt", {}, t("users.email")),
          el("dd", {}, person.email),
        ),
        el(
          "div",
          {},
          el("dt", {}, t("users.city")),
          el("dd", {}, person.city || "—"),
        ),
        el(
          "div",
          {},
          el("dt", {}, t("users.category")),
          el("dd", {}, person.category || "—"),
        ),
        el(
          "div",
          {},
          el("dt", {}, t("users.section")),
          el(
            "dd",
            {},
            // Anonymous per-item callback for person.sections.map(), inside UsersPage.panel.
            person.sections
              .map((section) => t(SECTIONS[section] ?? "app.name"))
              .join(", "),
          ),
        ),
      );

      return el(
        "tr",
        {},
        el(
          "td",
          { attrs: { colspan: "5" } },
          el(
            "div",
            { class: "db-people__panel" },
            person.image
              ? el("img", {
                  class: "db-people__picture",
                  src: person.image,
                  alt: "",
                  loading: "lazy",
                })
              : el(
                  "span",
                  { class: "db-avatar db-avatar--xl" },
                  el(
                    "span",
                    { class: "db-avatar__initials" },
                    initials(person.name),
                  ),
                ),
            facts,
          ),
        ),
      );
    }
  }

  BasePage.boot(UsersPage);
})();
