// ============================================================
// js/pages/login.js — sign in, or create the local account
//
// The form is validated twice: the browser's own checks first, then Auth,
// which owns the RegExp for the email and the minimum password length. The
// page a visitor came from is carried in ?next= and used after the sign-in.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Auth, BasePage, Toast, el, nextPage, qs, registerUrl, t } = DB;

  /**
   * Sign in and create an account, in one page with two tabs.
   * Used by: public/js/pages/login.js:143 (LoginPage (passed as a value))
   */
  class LoginPage extends BasePage {
    #mode = "signin";

    /**
     * Picks the tab from ?tab=signup, then paints the form.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    async mount() {
      const wanted = new URLSearchParams(window.location.search).get("tab");
      this.#mode = wanted === "signup" ? "signup" : "signin";
      this.render();
    }

    /**
     * The tab clicks and the form submit, both delegated because the form is rebuilt when the tab changes.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      // Tabs and submit both go through delegation: the form is rebuilt when
      // the mode changes
      // Anonymous click listener on this.root, inside LoginPage.bind.
      this.root.addEventListener("click", (event) => {
        const tab = event.target.closest("[data-tab]");
        if (!tab) return;
        this.#mode = tab.dataset.tab;
        this.render();
      });

      // Anonymous submit listener on this.root, inside LoginPage.bind.
      this.root.addEventListener("submit", (event) => {
        event.preventDefault();
        this.submit();
      });
    }

    /**
     * Paints the tabs, the fields for the chosen mode and the error slot.
     * Used by: public/js/pages/login.js:29 (this.render()), public/js/pages/login.js:44 (this.render())
     */
    render() {
      const signup = this.#mode === "signup";

      const tabs = el(
        "div",
        { class: "db-tabs", attrs: { role: "tablist" } },
        el(
          "button",
          {
            class: `db-tabs__btn${signup ? "" : " is-active"}`,
            type: "button",
            dataset: { tab: "signin" },
            attrs: { role: "tab", "aria-selected": String(!signup) },
          },
          t("login.tabSignin"),
        ),
        el(
          "button",
          {
            class: `db-tabs__btn${signup ? " is-active" : ""}`,
            type: "button",
            dataset: { tab: "signup" },
            attrs: { role: "tab", "aria-selected": String(signup) },
          },
          t("login.tabSignup"),
        ),
      );

      const fields = [
        signup
          ? el(
              "label",
              { class: "db-field" },
              el("span", {}, t("login.name")),
              el("input", {
                class: "db-input",
                name: "name",
                autocomplete: "name",
                required: "required",
                minlength: 2,
              }),
            )
          : null,
        el(
          "label",
          { class: "db-field" },
          el("span", {}, t("login.email")),
          el("input", {
            class: "db-input",
            name: "email",
            type: "email",
            autocomplete: "email",
            required: "required",
          }),
        ),
        el(
          "label",
          { class: "db-field" },
          el("span", {}, t("login.password")),
          el("input", {
            class: "db-input",
            name: "password",
            type: "password",
            autocomplete: signup ? "new-password" : "current-password",
            required: "required",
            minlength: 8,
          }),
          el("span", { class: "db-field__hint" }, t("login.hint")),
        ),
      ];

      const form = el(
        "form",
        { class: "db-form db-login__form", id: "loginForm" },
        ...fields,
        el("p", {
          class: "db-field__error",
          dataset: { loginError: "" },
          hidden: true,
        }),
        el(
          "button",
          { class: "db-btn db-btn--block", type: "submit" },
          t(signup ? "login.tabSignup" : "login.tabSignin"),
        ),
      );

      this.root.append(
        el(
          "div",
          { class: "db-login" },
          el(
            "div",
            { class: "db-card db-login__card" },
            el("h1", { class: "db-login__title" }, t("login.title")),
            el("p", { class: "db-login__subtitle" }, t("login.subtitle")),
            tabs,
            form,
            el(
              "a",
              {
                class: "db-login__back",
                href: registerUrl(nextPage(window.location.search, "") || ""),
              },
              t("register.open"),
            ),
            el(
              "a",
              { class: "db-login__back", href: "index.html" },
              t("gate.back"),
            ),
          ),
        ),
      );
    }

    /**
     * Validates the form, signs in or registers, and returns the visitor to where they came from.
     * Used by: public/js/pages/login.js:50 (this.submit())
     */
    async submit() {
      const form = qs("#loginForm");
      const error = qs("[data-login-error]");
      const data = Object.fromEntries(new FormData(form).entries());

      error.hidden = true;

      try {
        if (this.#mode === "signup") {
          await this.auth.register(data);
          Toast.success(t("toast.saved"));
        } else {
          await this.auth.login(data.email, data.password);
          Toast.success(t("toast.saved"));
        }
        window.location.href = nextPage(window.location.search);
      } catch (failure) {
        error.hidden = false;
        error.textContent = failure.message;
      }
    }
  }

  BasePage.boot(LoginPage);
})();
