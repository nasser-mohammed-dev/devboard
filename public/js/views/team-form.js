// ============================================================
// js/views/team-form.js — add or edit one team member
//
// One form for the two places a member is written: the Team page and the
// member's own detail page. Name and role are required; the rest is optional
// and is shown on the detail page when it is filled in.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Modal, Team, Toast, Validation, el, t } = DB;

  const FIELDS = [
    { key: "name", label: "team.name", required: true },
    { key: "role", label: "team.role", required: true },
    { key: "department", label: "team.department" },
    { key: "email", label: "team.email" },
    { key: "phone", label: "team.phone" },
    { key: "bio", label: "team.bio", long: true },
  ];

  /**
   * The create and edit form for a team member, opened in the dialog.
   * Used by: public/js/views/team-form.js:96 (TeamForm (from DB)), public/js/pages/team-member.js:51 (TeamForm.open()), public/js/pages/team.js:42 (TeamForm.open()), public/js/pages/team.js:94 (TeamForm.open()), +2 more in docs/CODE-MAP.md
   */
  class TeamForm {
    /**
     * Opens the member form for a new or an existing member, validates it and calls back after a save.
     * Used by: public/js/pages/team-member.js:51 (TeamForm.open()), public/js/pages/team.js:42 (TeamForm.open()), public/js/pages/team.js:94 (TeamForm.open())
     */
    static open({ member = null, onSaved = null } = {}) {
      const controls = {};
      const error = el("p", {
        class: "db-field__error",
        attrs: { role: "alert" },
        hidden: true,
      });

      // Anonymous per-item callback for FIELDS.map(), inside TeamForm.open.
      const fields = FIELDS.map((field) => {
        const control = field.long
          ? el("textarea", {
              class: "db-input",
              rows: 4,
              dataset: { field: field.key },
            })
          : el("input", {
              class: "db-input",
              type: "text",
              dataset: { field: field.key },
            });
        control.value = member?.[field.key] ?? "";
        controls[field.key] = control;
        return el("label", { class: "db-field" }, t(field.label), control);
      });

      /**
       * Validates the member form and saves it, showing the first failing field instead of saving.
       * Used by: public/js/views/team-form.js:80 (submit()), public/js/views/team-form.js:89 (submit (passed as a value)), public/js/pages/login.js:120 (submit()), public/js/pages/register.js:86 (submit()), +2 more in docs/CODE-MAP.md
       */
      const submit = () => {
        const values = {};
        for (const field of FIELDS)
          values[field.key] = controls[field.key].value;

        /**
         * Shows one error message under the member form.
         * Used by: public/js/views/team-form.js:65 (fail()), public/js/views/team-form.js:66 (fail()), public/js/views/team-form.js:67 (fail()), public/js/pages/register.js:103 (fail()), +3 more in docs/CODE-MAP.md
         */
        const fail = (message) => {
          error.textContent = message;
          error.hidden = false;
          return null;
        };

        if (!Validation.isLongEnough(values.name))
          return fail(t("team.error.name"));
        if (!Validation.isLongEnough(values.role))
          return fail(t("team.error.role"));
        if (values.email && !Validation.isEmail(values.email))
          return fail(t("team.error.email"));

        const saved = Team.save(values, member?.id ?? "");
        Toast.success(t(member ? "toast.memberUpdated" : "toast.memberAdded"));
        Modal.close();
        if (onSaved) onSaved(saved);
        return saved;
      };

      const body = el(
        "form",
        { class: "db-form", dataset: { teamForm: "" } },
        ...fields,
        error,
      );
      // Anonymous submit listener on body, inside fail.
      body.addEventListener("submit", (event) => {
        event.preventDefault();
        submit();
      });

      Modal.open({
        title: t(member ? "team.editTitle" : "team.newTitle"),
        body,
        actions: [
          // Anonymous onClick handler of a button, inside fail.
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
              class: "db-btn",
              type: "button",
              dataset: { saveMember: "" },
              onClick: submit,
            },
            t(member ? "common.save" : "team.add"),
          ),
        ],
      });
    }
  }

  Object.assign(DB, { TeamForm });
})();
