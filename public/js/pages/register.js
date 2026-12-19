// ============================================================
// js/pages/register.js — a real registration form
//
// Name, email, password and the confirmation, each checked against the shared
// RegExp before the account is created. On success the visitor is signed in
// and lands straight in the app, on the page that asked for an account when
// there was one.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { BasePage, Toast, Validation, el, loginUrl, nextPage, qs, t } = DB;

  /**
   * The create-account page, kept as its own page so a link can point at it directly.
   * Used by: public/js/pages/register.js:125 (RegisterPage (passed as a value))
   */
  class RegisterPage extends BasePage {
    /**
     * Paints the page.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    async mount() {
      this.render();
    }

    /**
     * The form submit, delegated so the rebuilt form keeps working.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      // Anonymous submit listener on this.root, inside RegisterPage.bind.
      this.root.addEventListener("submit", (event) => {
        event.preventDefault();
        this.submit();
      });
    }

    /**
     * Paints the form: name, email, password, confirm and the error slot.
     * Used by: public/js/pages/register.js:28 (this.render())
     */
    render() {
      /**
       * One labelled field of the registration form.
       * Used by: public/js/pages/register.js:55 (field()), public/js/pages/register.js:58 (field()), public/js/pages/register.js:61 (field()), public/js/pages/register.js:64 (field()), +9 more in docs/CODE-MAP.md
       */
      const field = (label, control) =>
        el("label", { class: "db-field" }, el("span", {}, label), control);

      const form = el(
        "form",
        {
          class: "db-form db-login__form",
          id: "registerForm",
          attrs: { novalidate: "" },
        },
        field(
          t("login.name"),
          el("input", {
            class: "db-input",
            name: "name",
            autocomplete: "name",
            required: "required",
            minlength: 2,
          }),
        ),
        field(
          t("login.email"),
          el("input", {
            class: "db-input",
            name: "email",
            type: "email",
            autocomplete: "email",
            required: "required",
          }),
        ),
        field(
          t("login.password"),
          el("input", {
            class: "db-input",
            name: "password",
            type: "password",
            autocomplete: "new-password",
            required: "required",
          }),
        ),
        field(
          t("register.confirm"),
          el("input", {
            class: "db-input",
            name: "confirm",
            type: "password",
            autocomplete: "new-password",
            required: "required",
          }),
        ),
        el("span", { class: "db-field__hint" }, t("register.hint")),
        el("p", {
          class: "db-field__error",
          dataset: { registerError: "" },
          hidden: true,
        }),
        el(
          "button",
          { class: "db-btn db-btn--block", type: "submit" },
          t("register.submit"),
        ),
      );

      this.root.append(
        el(
          "div",
          { class: "db-login" },
          el(
            "div",
            { class: "db-card db-login__card" },
            el("h1", { class: "db-login__title" }, t("register.title")),
            el("p", { class: "db-login__subtitle" }, t("register.subtitle")),
            form,
            el(
              "a",
              {
                class: "db-login__back",
                href: loginUrl(nextPage(window.location.search, "") || ""),
              },
              t("register.have"),
            ),
          ),
        ),
      );
    }

    /**
     * The same rules the account applies, checked before anything is saved
     * Used by: public/js/pages/register.js:39 (this.submit())
     */
    submit() {
      const data = Object.fromEntries(
        new FormData(qs("#registerForm")).entries(),
      );
      const error = qs("[data-register-error]");
      error.hidden = true;

      if (!Validation.isLongEnough(data.name))
        return this.fail(error, "login.error.name");
      if (!Validation.isEmail(data.email))
        return this.fail(error, "login.error.email");
      if (!Validation.isPassword(data.password))
        return this.fail(error, "login.error.password");
      if (data.password !== data.confirm)
        return this.fail(error, "login.error.confirm");

      return this.create(data, error);
    }

    /**
     * Shows one error under the form, translated.
     * Used by: public/js/pages/register.js:91 (this.fail()), public/js/pages/register.js:92 (this.fail()), public/js/pages/register.js:93 (this.fail()), public/js/pages/register.js:94 (this.fail())
     */
    fail(error, key) {
      error.hidden = false;
      error.textContent = t(key);
    }

    /**
     * Creates the account, then returns the visitor to where they came from; a failure goes back to fail().
     * Used by: public/js/pages/register.js:96 (this.create())
     */
    async create(data, error) {
      try {
        await this.auth.register(data);
        Toast.success(t("toast.registered"));
        // Straight into the app, on the page that asked for an account
        window.location.href = nextPage(window.location.search, "index.html");
      } catch (failure) {
        error.hidden = false;
        error.textContent = failure.message;
      }
    }
  }

  BasePage.boot(RegisterPage);
})();
