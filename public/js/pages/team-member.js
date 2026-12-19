// ============================================================
// js/pages/team-member.js — one member of the team, by id
//
// The record behind a row of the team table: the role, the department, the
// contact details and the status, with the same four actions the table offers
// so a detail page is a place to work, not only to look.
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
    date,
    el,
    initials,
    qs,
    t,
  } = DB;

  /**
   * One team member: their details, their tasks, and the edit, suspend and delete actions.
   * Used by: public/js/pages/team-member.js:137 (TeamMemberPage (passed as a value))
   */
  class TeamMemberPage extends BasePage {
    /**
     * Reads the member id from the query string and paints, or shows a not-found state.
     * Used by: public/js/pages/team-member.js:51 (this.mount()), public/js/pages/team-member.js:55 (this.mount()), public/js/pages/team-member.js:59 (this.mount()), public/js/core/base-page.js:41 (this.mount() (override))
     */
    mount() {
      const id = new URLSearchParams(window.location.search).get("id");
      this.member = id ? Team.get(id) : null;

      if (!this.member) {
        clearNode(this.root).append(
          this.stateBlock({
            icon: "person_off",
            title: t("team.notFound"),
            text: t("team.notFoundHint"),
            action: el(
              "a",
              { class: "db-btn db-btn--ghost", href: "team.html" },
              t("team.back"),
            ),
          }),
        );
        return;
      }
      this.render();
    }

    /**
     * Edit, suspend or restore, and delete, through one delegated listener.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      // Anonymous click listener on this.root, inside TeamMemberPage.bind.
      this.root.addEventListener("click", (event) => {
        if (event.target.closest("[data-edit]")) {
          // Anonymous onSaved handler of an element, inside TeamMemberPage.bind.
          TeamForm.open({ member: this.member, onSaved: () => this.mount() });
        } else if (event.target.closest("[data-suspend]")) {
          Team.setStatus(this.member.id, "suspended");
          Toast.success(t("toast.memberSuspended"));
          this.mount();
        } else if (event.target.closest("[data-restore]")) {
          Team.setStatus(this.member.id, "active");
          Toast.success(t("toast.memberRestored"));
          this.mount();
        } else if (event.target.closest("[data-delete]")) {
          this.#remove();
        }
      });
    }

    /**
     * Confirms, then deletes the member and returns to the team page.
     * Used by: public/js/pages/team-member.js:61 (this.#remove())
     */
    #remove() {
      Modal.open({
        title: t("team.deleteTitle"),
        body: el("p", {}, t("team.deleteText", { name: this.member.name })),
        actions: [
          // Anonymous onClick handler of a button, inside TeamMemberPage.#remove.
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
              // Anonymous onClick handler of a button, inside TeamMemberPage.#remove.
              onClick: () => {
                Team.remove(this.member.id);
                Toast.success(t("toast.memberRemoved"));
                window.location.href = "team.html";
              },
            },
            t("team.deleteConfirm"),
          ),
        ],
      });
    }

    /**
     * Paints the member card, their tasks and their status.
     * Used by: public/js/pages/team-member.js:39 (this.render())
     */
    render() {
      const member = this.member;
      const suspended = member.status === "suspended";

      const facts = el(
        "dl",
        { class: "db-team__facts" },
        el(
          "div",
          {},
          el("dt", {}, t("team.role")),
          el("dd", {}, member.role || "—"),
        ),
        el(
          "div",
          {},
          el("dt", {}, t("team.department")),
          el("dd", {}, member.department || "—"),
        ),
        el(
          "div",
          {},
          el("dt", {}, t("team.email")),
          el(
            "dd",
            {},
            member.email
              ? el(
                  "a",
                  { class: "db-link", href: `mailto:${member.email}` },
                  member.email,
                )
              : "—",
          ),
        ),
        el(
          "div",
          {},
          el("dt", {}, t("team.phone")),
          el("dd", {}, member.phone || "—"),
        ),
        el(
          "div",
          {},
          el("dt", {}, t("team.joined")),
          el("dd", {}, date(member.joinedAt)),
        ),
        el(
          "div",
          {},
          el("dt", {}, t("team.status")),
          el(
            "dd",
            {},
            el(
              "span",
              {
                class: `db-badge${suspended ? " db-badge--warning" : " db-badge--success"}`,
              },
              t(suspended ? "team.statusSuspended" : "team.statusActive"),
            ),
          ),
        ),
      );

      clearNode(this.root).append(
        el(
          "a",
          { class: "db-detail__back", href: "team.html" },
          el("span", { class: "material-icons" }, "arrow_back"),
          t("team.back"),
        ),
        el(
          "section",
          { class: "db-card db-team__card" },
          el(
            "div",
            { class: "db-person" },
            el(
              "span",
              { class: "db-avatar db-avatar--xl" },
              el(
                "span",
                { class: "db-avatar__initials" },
                initials(member.name),
              ),
            ),
            el(
              "div",
              {},
              el("h1", { class: "db-detail__title" }, member.name),
              el(
                "p",
                { class: "db-item__meta" },
                `${member.role}${member.department ? ` · ${member.department}` : ""}`,
              ),
            ),
          ),
          member.bio ? el("p", { class: "db-detail__text" }, member.bio) : null,
          facts,
          el(
            "div",
            { class: "db-detail__actions" },
            el(
              "button",
              { class: "db-btn", type: "button", dataset: { edit: "" } },
              el("span", { class: "material-icons" }, "edit"),
              t("common.edit"),
            ),
            suspended
              ? el(
                  "button",
                  {
                    class: "db-btn db-btn--ghost",
                    type: "button",
                    dataset: { restore: "" },
                  },
                  el("span", { class: "material-icons" }, "undo"),
                  t("team.restore"),
                )
              : el(
                  "button",
                  {
                    class: "db-btn db-btn--ghost",
                    type: "button",
                    dataset: { suspend: "" },
                  },
                  el("span", { class: "material-icons" }, "pause_circle"),
                  t("team.suspend"),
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
          ),
        ),
      );
    }
  }

  BasePage.boot(TeamMemberPage);
})();
