// ============================================================
// js/core/account-menu.js — the account in the header, and the chip below
// the sidebar
//
// Two hosts, one state: the chip at the bottom of the sidebar says who is
// signed in, the button in the header opens the menu. Both are rebuilt from
// the account, so a sign-in, a sign-out or an edited name is one refresh().
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Auth, Pictures, Toast, clearNode, el, loginUrl, qs, t } = DB;

  /**
   * The avatar and name chip in the page header, and the menu it opens. One instance for the whole shell,
   * painted by core/layout.js.
   * Used by: public/js/core/account-menu.js:32 (AccountMenu.refresh()), public/js/core/account-menu.js:33 (AccountMenu.#bind()), public/js/core/account-menu.js:67 (AccountMenu.#menu()), public/js/core/account-menu.js:118 (AccountMenu (from DB)), +5 more in docs/CODE-MAP.md
   */
  class AccountMenu {
    static #chip = null;
    static #host = null;

    /**
     * Called once by the layout, with the two places to fill
     * Used by: public/js/core/layout.js:50 (AccountMenu.mount())
     */
    static mount({ chip, host }) {
      AccountMenu.#chip = chip;
      AccountMenu.#host = host;
      AccountMenu.refresh();
      AccountMenu.#bind();
    }

    /**
     * Repaints the chip and the menu after the account changes: sign-in, sign-out, a new name or a new
     * profile picture.
     * Used by: public/js/core/account-menu.js:32 (AccountMenu.refresh()), public/js/pages/profile.js:83 (AccountMenu.refresh()), public/js/pages/profile.js:210 (AccountMenu.refresh())
     */
    static refresh() {
      const account = Auth.instance.current;

      if (AccountMenu.#chip) {
        clearNode(AccountMenu.#chip).append(
          el("span", { class: "db-avatar" }, Pictures.avatarNode(40)),
          el(
            "span",
            { class: "db-chip__text" },
            el(
              "span",
              { class: "db-chip__name" },
              account?.name ?? t("header.guest"),
            ),
            el(
              "span",
              { class: "db-chip__sub" },
              account?.email ?? t("common.notSignedIn"),
            ),
          ),
        );
      }

      if (!AccountMenu.#host) return;
      const avatar = el(
        "span",
        { class: "db-avatar" },
        Pictures.avatarNode(34),
      );
      clearNode(AccountMenu.#host).append(
        el(
          "button",
          {
            class: "db-account__button",
            type: "button",
            dataset: { accountToggle: "" },
            attrs: { "aria-haspopup": "true", "aria-expanded": "false" },
            // Anonymous onClick handler of a button, inside AccountMenu.refresh.
            onClick: () => DB.Layout.instance.toggleAccount(),
          },
          avatar,
          el(
            "span",
            { class: "db-account__name" },
            account?.name.split(" ")[0] ?? t("header.guest"),
          ),
          el("span", { class: "material-icons" }, "expand_more"),
        ),
        AccountMenu.#menu(account),
      );
    }

    /**
     * Builds the dropdown list of account actions for the signed-in account, or the sign-in / create-account
     * pair for a visitor.
     * Used by: public/js/core/account-menu.js:67 (AccountMenu.#menu())
     */
    static #menu(account) {
      const items = account
        ? [
            el(
              "p",
              { class: "db-menu__head" },
              el("strong", {}, account.name),
              el("span", {}, account.email),
            ),
            el(
              "a",
              { class: "db-menu__link", href: "profile.html" },
              el("span", { class: "material-icons" }, "account_circle"),
              t("common.profile"),
            ),
            el(
              "a",
              { class: "db-menu__link", href: "favorites.html" },
              el("span", { class: "material-icons" }, "star"),
              t("nav.favorites"),
            ),
            el(
              "button",
              {
                class: "db-menu__link",
                type: "button",
                dataset: { accountAction: "signout" },
              },
              el("span", { class: "material-icons" }, "logout"),
              t("common.signout"),
            ),
          ]
        : [
            el(
              "p",
              { class: "db-menu__head" },
              el("strong", {}, t("common.notSignedIn")),
            ),
            el(
              "a",
              { class: "db-menu__link", href: loginUrl() },
              el("span", { class: "material-icons" }, "login"),
              t("common.signin"),
            ),
          ];

      return el(
        "div",
        { class: "db-menu", dataset: { accountMenu: "" } },
        ...items,
      );
    }

    /**
     * Listens once on the menu host and turns a click on [data-account-action] into the matching action:
     * profile, settings, sign out.
     * Used by: public/js/core/account-menu.js:33 (AccountMenu.#bind())
     */
    static #bind() {
      // Anonymous click listener on AccountMenu.#host?, inside AccountMenu.#bind.
      AccountMenu.#host?.addEventListener("click", (event) => {
        const action = event.target.closest("[data-account-action]")?.dataset
          .accountAction;
        if (action !== "signout") return;
        Auth.instance.signOut();
        Toast.success(t("toast.signedOut"));
        window.location.href = "index.html";
      });
    }
  }

  Object.assign(DB, { AccountMenu, qs });
})();
