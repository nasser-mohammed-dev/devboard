// ============================================================
// js/pages/team.js — the team: add, edit, suspend, delete
//
// The table holds the active members only. A suspended member keeps their
// record and moves to the block underneath, marked as suspended, with the two
// actions that matter there: put them back, or remove them.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const {
    BasePage,
    Modal,
    Team,
    TeamForm,
    Toast,
    clearNode,
    debounce,
    el,
    initials,
    qs,
    t,
  } = DB;

  /**
   * The team page: the active members in one table, the suspended ones in another, with search and department
   * filter.
   * Used by: public/js/pages/team.js:240 (TeamPage (passed as a value))
   */
  class TeamPage extends BasePage {
    #query = "";
    #dept = "";

    /**
     * Fills the department filter, then paints.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    mount() {
      this.render();
    }

    /**
     * The add button, the search box, the department filter and every row action.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      // Anonymous click listener on qs('[data-new]'), inside TeamPage.bind.
      qs("[data-new]").addEventListener("click", () => {
        // Anonymous onSaved handler of an element, inside TeamPage.bind.
        TeamForm.open({ onSaved: () => this.render() });
      });

      // Anonymous callback passed to debounce(), inside TeamPage.bind.
      qs("[data-search]").addEventListener(
        "input",
        debounce((event) => {
          this.#query = event.target.value.trim().toLowerCase();
          this.render();
        }, 200),
      );

      // Anonymous change listener on qs('[data-dept]'), inside TeamPage.bind.
      qs("[data-dept]").addEventListener("change", (event) => {
        this.#dept = event.target.value;
        this.render();
      });

      // Anonymous click listener on this.root, inside TeamPage.bind.
      this.root.addEventListener("click", (event) => {
        const edit = event.target.closest("[data-edit]");
        if (edit) return this.#edit(edit.dataset.edit);
        const suspend = event.target.closest("[data-suspend]");
        if (suspend) return this.#status(suspend.dataset.suspend, "suspended");
        const restore = event.target.closest("[data-restore]");
        if (restore) return this.#status(restore.dataset.restore, "active");
        const remove = event.target.closest("[data-delete]");
        if (remove) return this.#remove(remove.dataset.delete);
        return null;
      });
    }

    /**
     * The department filter, built from the team itself
     * Used by: public/js/pages/team.js:236 (this.departments())
     */
    departments() {
      const select = qs("[data-dept]");
      if (!select) return;
      // Anonymous per-item callback for Team.map(), inside TeamPage.departments.
      const names = [
        ...new Set(
          Team.all()
            .map((member) => member.department)
            .filter(Boolean),
        ),
      ].sort();
      select.append(
        el("option", { value: "" }, t("common.all")),
        // Anonymous per-item callback for ...names.map(), inside TeamPage.departments.
        ...names.map((name) => el("option", { value: name }, name)),
      );
    }

    /**
     * Opens the member form and repaints after it is saved.
     * Used by: public/js/pages/team.js:60 (this.#edit())
     */
    #edit(id) {
      const member = Team.get(id);
      // Anonymous onSaved handler of an element, inside TeamPage.#edit.
      if (member) TeamForm.open({ member, onSaved: () => this.render() });
    }

    /**
     * Suspends or restores one member and repaints.
     * Used by: public/js/pages/team.js:62 (this.#status()), public/js/pages/team.js:64 (this.#status())
     */
    #status(id, status) {
      Team.setStatus(id, status);
      Toast.success(
        t(
          status === "suspended"
            ? "toast.memberSuspended"
            : "toast.memberRestored",
        ),
      );
      this.render();
    }

    /**
     * Confirms, then deletes one member and repaints.
     * Used by: public/js/pages/team.js:66 (this.#remove())
     */
    #remove(id) {
      const member = Team.get(id);
      if (!member) return;
      Modal.open({
        title: t("team.deleteTitle"),
        body: el("p", {}, t("team.deleteText", { name: member.name })),
        actions: [
          // Anonymous onClick handler of a button, inside TeamPage.#remove.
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
              // Anonymous onClick handler of a button, inside TeamPage.#remove.
              onClick: () => {
                Team.remove(id);
                Modal.close();
                Toast.success(t("toast.memberRemoved"));
                this.render();
              },
            },
            t("team.deleteConfirm"),
          ),
        ],
      });
    }

    /**
     * Whether a member passes the current search text and department filter.
     * Used by: public/js/pages/team.js:206 (this.#matches()), public/js/pages/team.js:208 (this.#matches())
     */
    #matches(member) {
      if (this.#dept && member.department !== this.#dept) return false;
      if (!this.#query) return true;
      return `${member.name} ${member.role} ${member.department} ${member.email}`
        .toLowerCase()
        .includes(this.#query);
    }

    /**
     * One member row with its action buttons.
     * Used by: public/js/pages/team.js:197 (this.#row())
     */
    #row(member, suspended) {
      const actions = suspended
        ? [
            el(
              "button",
              {
                class: "db-btn db-btn--ghost db-btn--sm",
                type: "button",
                dataset: { restore: member.id },
              },
              el("span", { class: "material-icons" }, "undo"),
              t("team.restore"),
            ),
            el(
              "button",
              {
                class: "db-btn db-btn--ghost db-btn--icon",
                type: "button",
                dataset: { delete: member.id },
                attrs: {
                  "aria-label": t("common.delete"),
                  title: t("common.delete"),
                },
              },
              el("span", { class: "material-icons" }, "delete"),
            ),
          ]
        : [
            el(
              "button",
              {
                class: "db-btn db-btn--ghost db-btn--icon",
                type: "button",
                dataset: { edit: member.id },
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
                dataset: { suspend: member.id },
                attrs: {
                  "aria-label": t("team.suspend"),
                  title: t("team.suspend"),
                },
              },
              el("span", { class: "material-icons" }, "pause_circle"),
            ),
            el(
              "button",
              {
                class: "db-btn db-btn--ghost db-btn--icon",
                type: "button",
                dataset: { delete: member.id },
                attrs: {
                  "aria-label": t("common.delete"),
                  title: t("common.delete"),
                },
              },
              el("span", { class: "material-icons" }, "delete"),
            ),
          ];

      return el(
        "tr",
        { class: suspended ? "db-team__row is-suspended" : "db-team__row" },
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
                initials(member.name),
              ),
            ),
            el(
              "a",
              {
                class: "db-link",
                href: `team-member.html?id=${encodeURIComponent(member.id)}`,
              },
              member.name,
            ),
          ),
        ),
        el("td", {}, member.role),
        el("td", {}, member.department || "—"),
        el(
          "td",
          {},
          el(
            "a",
            { class: "db-link", href: `mailto:${member.email}` },
            member.email || "—",
          ),
        ),
        el(
          "td",
          {},
          el(
            "span",
            {
              class: `db-badge${suspended ? " db-badge--warning" : " db-badge--success"}`,
            },
            t(suspended ? "team.statusSuspended" : "team.statusActive"),
          ),
        ),
        el("td", { class: "db-table__actions" }, ...actions),
      );
    }

    /**
     * One of the two tables, with its column heads and rows.
     * Used by: public/js/pages/team.js:224 (this.#table()), public/js/pages/team.js:232 (this.#table())
     */
    #table(members, suspended) {
      const head = el(
        "thead",
        {},
        el(
          "tr",
          {},
          el("th", { attrs: { scope: "col" } }, t("team.name")),
          el("th", { attrs: { scope: "col" } }, t("team.role")),
          el("th", { attrs: { scope: "col" } }, t("team.department")),
          el("th", { attrs: { scope: "col" } }, t("team.email")),
          el("th", { attrs: { scope: "col" } }, t("team.status")),
          el(
            "th",
            { attrs: { scope: "col" } },
            el("span", { class: "visually-hidden" }, t("common.actions")),
          ),
        ),
      );

      return el(
        "div",
        { class: `db-table-wrap${suspended ? "" : " db-team__active"}` },
        el(
          "table",
          { class: "db-table" },
          head,
          // Anonymous per-item callback for ...members.map(), inside TeamPage.#table.
          el(
            "tbody",
            {},
            ...members.map((member) => this.#row(member, suspended)),
          ),
        ),
      );
    }

    /**
     * Paints both tables, filtered, or the empty state.
     * Used by: public/js/pages/team.js:31 (this.render()), public/js/pages/team.js:42 (this.render()), public/js/pages/team.js:48 (this.render()), public/js/pages/team.js:54 (this.render()), +3 more in docs/CODE-MAP.md
     */
    render() {
      // Anonymous per-item callback for Team.filter(), inside TeamPage.render.
      const active = Team.active().filter((member) => this.#matches(member));
      // Anonymous per-item callback for Team.filter(), inside TeamPage.render.
      const suspended = Team.suspended().filter((member) =>
        this.#matches(member),
      );

      clearNode(this.root).append(
        el(
          "div",
          { class: "db-entries__head" },
          el(
            "div",
            { class: "db-page__head" },
            el("h1", { class: "db-page__title" }, t("team.title")),
            el("p", { class: "db-page__subtitle" }, t("team.subtitle")),
          ),
          el(
            "button",
            { class: "db-btn", type: "button", dataset: { new: "" } },
            el("span", { class: "material-icons" }, "person_add"),
            t("team.new"),
          ),
        ),
        el(
          "div",
          { class: "db-toolbar" },
          el(
            "label",
            { class: "db-toolbar__search" },
            el("span", { class: "material-icons" }, "search"),
            el("input", {
              class: "db-input",
              type: "search",
              dataset: { search: "" },
              attrs: {
                placeholder: t("team.search"),
                "aria-label": t("team.search"),
              },
            }),
          ),
          el("select", {
            class: "db-select db-select--auto",
            dataset: { dept: "" },
            attrs: { "aria-label": t("team.department") },
          }),
          el(
            "span",
            { class: "db-toolbar__count" },
            t("team.count", { count: active.length }),
          ),
        ),
        active.length > 0
          ? this.#table(active, false)
          : this.stateBlock({
              icon: "groups",
              title: t("team.empty"),
              text: t("team.emptyHint"),
            }),
        ...(suspended.length > 0
          ? [
              el(
                "section",
                { class: "db-team__section" },
                el(
                  "h2",
                  { class: "db-team__section-title" },
                  el("span", { class: "material-icons" }, "pause_circle"),
                  t("team.suspendedTitle", { count: suspended.length }),
                ),
                el("p", { class: "db-card__hint" }, t("team.suspendedHint")),
                this.#table(suspended, true),
              ),
            ]
          : []),
      );

      this.departments();
    }
  }

  BasePage.boot(TeamPage);
})();
