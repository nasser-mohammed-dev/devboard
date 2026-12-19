// ============================================================
// js/views/entry-form.js — one form for Lists, for Content and for the
// owner's own feed
//
// The three surfaces collect almost the same fields, so they share this form
// and differ only in the list of fields and in the kinds the category offers,
// both read from core/entries-store.js. One form means one validation, one
// picture picker and one save path instead of three that drift apart.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Entries, Modal, Picker, Toast, Validation, el, t } = DB;

  const FIELDS = {
    lists: ["category", "title", "bio", "price", "description", "images"],
    content: ["category", "title", "description", "images", "extra1", "extra2"],
    mine: ["category", "title", "description", "extra1"],
  };

  const LABEL = {
    category: "form.category",
    title: "form.title",
    bio: "form.bio",
    price: "form.price",
    description: "form.description",
    images: "form.images",
    extra1: "form.extra1",
    extra2: "form.extra2",
  };

  /**
   * The create and edit form for Lists, Content and My Feeds entries, opened in the dialog.
   * Used by: public/js/views/entry-form.js:144 (EntryForm (from DB)), public/js/pages/my-feeds.js:77 (EntryForm.open()), public/js/pages/my-feeds.js:87 (EntryForm.open()), public/js/views/entry-detail.js:84 (EntryForm.open()), +5 more in docs/CODE-MAP.md
   */
  class EntryForm {
    /**
     * Opens the form in a modal. `entry` is the record being edited, or null to create one. `onSaved(entry)`
     * runs after the store has written.
     * Used by: public/js/pages/my-feeds.js:77 (EntryForm.open()), public/js/pages/my-feeds.js:87 (EntryForm.open()), public/js/views/entry-detail.js:84 (EntryForm.open()), public/js/views/entry-page.js:111 (EntryForm.open()), +1 more in docs/CODE-MAP.md
     */
    static open({ collection, entry = null, onSaved = null }) {
      const kinds = Entries.kinds(collection);
      const controls = {};
      const error = el("p", {
        class: "db-field__error",
        attrs: { role: "alert" },
        hidden: true,
      });
      const mediaHost = el("div", { class: "db-media" });
      let picker = null;

      /**
       * One labelled control of the entry form: label, input and the error slot under it.
       * Used by: public/js/views/entry-form.js:85 (field (passed as a value)), public/js/pages/register.js:55 (field()), public/js/pages/register.js:58 (field()), public/js/pages/register.js:61 (field()), +9 more in docs/CODE-MAP.md
       */
      const field = (key) => {
        const labelKey =
          key === "description" && collection === "mine"
            ? "form.text"
            : (LABEL[key] ?? "form.title");
        let control;

        if (key === "category") {
          control = el(
            "select",
            { class: "db-select", dataset: { field: key } },
            // Anonymous per-item callback for ...kinds.map(), inside field.
            ...kinds.map((kind) =>
              el("option", { value: kind }, t(`${collection}.kind.${kind}`)),
            ),
          );
          control.value = entry?.category ?? kinds[0];
        } else if (key === "description") {
          control = el("textarea", {
            class: "db-input",
            rows: 6,
            dataset: { field: key },
          });
          control.value = entry?.description ?? "";
        } else if (key === "images") {
          control = mediaHost;
          picker = new Picker({
            host: mediaHost,
            images: entry?.images ?? [],
            max: Entries.maxImages,
          });
        } else {
          control = el("input", {
            class: "db-input",
            type: "text",
            dataset: { field: key },
            attrs: key === "price" ? { inputmode: "decimal" } : {},
          });
          control.value = entry?.[key] ?? "";
        }

        controls[key] = control;
        return el("label", { class: "db-field" }, t(labelKey), control);
      };

      const body = el(
        "form",
        { class: "db-form", dataset: { entryForm: collection } },
        ...FIELDS[collection].map(field),
        error,
      );

      /**
       * Validates the form and saves the entry, showing the first failing field instead of saving.
       * Used by: public/js/views/entry-form.js:127 (submit()), public/js/views/entry-form.js:137 (submit (passed as a value)), public/js/pages/login.js:120 (submit()), public/js/pages/register.js:86 (submit()), +2 more in docs/CODE-MAP.md
       */
      const submit = () => {
        const values = {};
        for (const key of FIELDS[collection]) {
          if (key === "images") values.images = picker ? picker.value : [];
          else values[key] = controls[key].value;
        }

        /**
         * Shows one error message under the form.
         * Used by: public/js/views/entry-form.js:109 (fail()), public/js/views/entry-form.js:111 (fail()), public/js/views/entry-form.js:114 (fail()), public/js/pages/register.js:103 (fail()), +3 more in docs/CODE-MAP.md
         */
        const fail = (message) => {
          error.textContent = message;
          error.hidden = false;
          return null;
        };

        if (!Validation.isLongEnough(values.title, Validation.TITLE_MIN))
          return fail(t("form.error.title"));
        if (
          collection === "lists" &&
          values.price &&
          !Validation.isPrice(values.price)
        ) {
          return fail(t("form.error.price"));
        }
        if (
          values.extra1 &&
          /^https?:/i.test(values.extra1) &&
          !Validation.isUrl(values.extra1)
        ) {
          return fail(t("form.error.link"));
        }

        const saved = Entries.save(collection, values, entry?.id ?? "");
        Toast.success(t(entry ? "toast.entryUpdated" : "toast.entryCreated"));
        Modal.close();
        if (onSaved) onSaved(saved);
        return saved;
      };

      // Anonymous submit listener on body, inside fail.
      body.addEventListener("submit", (event) => {
        event.preventDefault();
        submit();
      });

      Modal.open({
        title: t(
          entry
            ? `form.editTitle.${collection}`
            : `form.newTitle.${collection}`,
        ),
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
              dataset: { saveEntry: "" },
              onClick: submit,
            },
            t(entry ? "common.save" : "form.create"),
          ),
        ],
      });
    }
  }

  Object.assign(DB, { EntryForm });
})();
