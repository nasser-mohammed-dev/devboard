// ============================================================
// js/pages/profile.js — the owner's data and pictures
//
// Personal data is four fields on the account; the pictures are the account's
// own list, five at most, exactly one of them the main one (the avatar in the
// header). Both write through the account, so the header follows a save.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const {
    AccountMenu,
    Auth,
    BasePage,
    Modal,
    Pictures,
    Toast,
    clearNode,
    date,
    el,
    qs,
    readImageFile,
    t,
  } = DB;

  /**
   * The read-only rows of the summary: which account field each one shows and its label.
   * Used by: public/js/pages/profile.js:32 (profileFields()), public/js/pages/profile.js:225 (profileFields())
   */
  const profileFields = () => [
    {
      name: "name",
      label: t("profile.name"),
      type: "text",
      autocomplete: "name",
    },
    { name: "email", label: t("profile.email") },
    {
      name: "phone",
      label: t("profile.phone"),
      type: "tel",
      autocomplete: "tel",
    },
    {
      name: "city",
      label: t("profile.city"),
      type: "text",
      autocomplete: "address-level2",
    },
    { name: "bio", label: t("profile.bio"), type: "textarea" },
  ];
  /**
   * The fields the editor offers, with their input type and label. Email is deliberately not among them.
   * Used by: public/js/pages/profile.js:82 (editableFields()), public/js/pages/profile.js:242 (editableFields())
   */
  const editableFields = () => profileFields().filter(({ type }) => type);

  /**
   * The profile page: the read-only summary of the account and the editor, with the pictures and the danger
   * zone.
   * Used by: public/js/pages/profile.js:300 (ProfilePage (passed as a value))
   */
  class ProfilePage extends BasePage {
    /**
     * Paints the page.
     * Used by: public/js/core/base-page.js:41 (this.mount() (override))
     */
    mount() {
      this.render();
    }

    /**
     * Every button on the page: edit, cancel, save, add picture, set main, remove, sign out, delete account.
     * Used by: public/js/core/base-page.js:42 (this.bind() (override))
     */
    bind() {
      // Anonymous click listener on this.root, inside ProfilePage.bind.
      this.root.addEventListener("click", (event) => {
        if (event.target.closest("[data-profile-edit]"))
          return this.#showDetails(true, true);
        if (event.target.closest("[data-profile-cancel]"))
          return this.#showDetails(false, true);
        const main = event.target.closest("[data-main-pick]");
        if (main) {
          Pictures.setPrimary(main.dataset.mainPick);
          this.#refreshPictures();
          return;
        }
        const remove = event.target.closest("[data-picture-remove]");
        if (remove) {
          Pictures.remove(remove.dataset.pictureRemove);
          this.#refreshPictures();
          return;
        }
        if (event.target.closest("[data-add-picture]")) this.#addPicture();
        if (event.target.closest("[data-signout]")) this.#signOut();
        if (event.target.closest("[data-delete-account]"))
          this.#deleteAccount();
      });

      // Anonymous submit listener on this.root, inside ProfilePage.bind.
      this.root.addEventListener("submit", (event) => {
        const form = event.target;
        if (!form.matches("[data-profile-form]")) return;
        event.preventDefault();
        try {
          const values = new FormData(form);
          // Anonymous per-item callback for Auth.instance.map(), inside ProfilePage.bind.
          Auth.instance.update(
            Object.fromEntries(
              editableFields().map(({ name }) => [name, values.get(name)]),
            ),
          );
          AccountMenu.refresh();
          this.#refreshIdentity();
          this.#showDetails(false, true);
          Toast.success(t("toast.profileSaved"));
        } catch (error) {
          Toast.error(error.message);
        }
      });
    }

    /**
     * Opens the file dialog, shrinks the picture and adds it to the account, refusing past the limit.
     * Used by: public/js/pages/profile.js:69 (this.#addPicture())
     */
    async #addPicture() {
      if (Pictures.count >= Pictures.max) {
        Toast.error(t("profile.error.limit"));
        return;
      }
      const input = el("input", {
        type: "file",
        accept: "image/jpeg,image/png,image/webp",
      });
      // Anonymous change listener on input, inside ProfilePage.#addPicture.
      input.addEventListener("change", async () => {
        const file = input.files?.[0];
        if (!file) return;
        try {
          const dataUrl = await readImageFile(file);
          Pictures.add({ dataUrl, bytes: dataUrl.length });
          this.#refreshPictures();
          Toast.success(t("toast.pictureAdded"));
        } catch (error) {
          Toast.error(error.message);
        }
      });
      input.click();
    }

    /**
     * Signs out and says so.
     * Used by: public/js/pages/profile.js:70 (this.#signOut())
     */
    #signOut() {
      Auth.instance.signOut();
      Toast.success(t("toast.signedOut"));
      window.location.href = "index.html";
    }

    /**
     * Confirms, then deletes the account and returns to the sign-in page.
     * Used by: public/js/pages/profile.js:71 (this.#deleteAccount())
     */
    #deleteAccount() {
      Modal.open({
        title: t("profile.danger"),
        body: el("p", {}, t("profile.dangerText")),
        actions: [
          // Anonymous onClick handler of a button, inside ProfilePage.#deleteAccount.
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
              // Anonymous onClick handler of a button, inside ProfilePage.#deleteAccount.
              onClick: () => {
                const id = Auth.instance.current?.id;
                Auth.instance.removeAccount();
                if (id) localStorage.removeItem(`devboard:entries:${id}`);
                if (id) localStorage.removeItem(`devboard:team:${id}`);
                window.location.href = "register.html";
              },
            },
            t("profile.confirmDelete"),
          ),
        ],
      });
    }

    /**
     * The picture grid: every picture with its set-main and remove controls.
     * Used by: public/js/pages/profile.js:212 (this.#pictures()), public/js/pages/profile.js:287 (this.#pictures())
     */
    #pictures() {
      const list = Pictures.list();
      // Anonymous per-item callback for list.map(), inside ProfilePage.#pictures.
      const rows = list.map((picture) =>
        el(
          "div",
          { class: `db-profile__picture${picture.primary ? " is-main" : ""}` },
          el("img", {
            class: "db-profile__thumb",
            src: picture.dataUrl,
            alt: "",
          }),
          el(
            "div",
            {},
            el(
              "p",
              {},
              picture.primary ? t("profile.main") : t("profile.picture"),
            ),
            el("p", { class: "db-item__meta" }, date(picture.addedAt)),
          ),
          el(
            "div",
            { class: "db-profile__picture-actions" },
            picture.primary
              ? null
              : el(
                  "button",
                  {
                    class: "db-btn db-btn--ghost db-btn--sm",
                    type: "button",
                    dataset: { mainPick: picture.id },
                  },
                  t("profile.setMain"),
                ),
            el(
              "button",
              {
                class: "db-btn db-btn--ghost db-btn--icon",
                type: "button",
                dataset: { pictureRemove: picture.id },
                attrs: {
                  "aria-label": t("profile.remove"),
                  title: t("profile.remove"),
                },
              },
              el("span", { class: "material-icons" }, "delete"),
            ),
          ),
        ),
      );

      return el(
        "div",
        { class: "db-profile__pictures" },
        list.length === 0
          ? el("p", { class: "db-card__hint" }, t("profile.noPictures"))
          : null,
        ...rows,
        el(
          "div",
          { class: "db-detail__actions" },
          el(
            "button",
            {
              class: "db-btn db-btn--ghost",
              type: "button",
              dataset: { addPicture: "" },
              disabled: list.length >= Pictures.max,
            },
            el("span", { class: "material-icons" }, "add_photo_alternate"),
            t("profile.addPicture"),
          ),
          el(
            "span",
            { class: "db-item__meta" },
            t("profile.counter", { count: list.length, max: Pictures.max }),
          ),
        ),
      );
    }

    /**
     * Repaints the name, the avatar and the header chip after the account changed.
     * Used by: public/js/pages/profile.js:84 (this.#refreshIdentity()), public/js/pages/profile.js:211 (this.#refreshIdentity())
     */
    #refreshIdentity() {
      const account = Auth.instance.current;
      clearNode(qs("[data-profile-avatar]", this.root)).append(
        Pictures.avatarNode(96),
      );
      qs("[data-profile-name]", this.root).textContent = account.name;
    }

    /**
     * Repaints the picture grid and everything that shows a picture.
     * Used by: public/js/pages/profile.js:60 (this.#refreshPictures()), public/js/pages/profile.js:66 (this.#refreshPictures()), public/js/pages/profile.js:110 (this.#refreshPictures())
     */
    #refreshPictures() {
      AccountMenu.refresh();
      this.#refreshIdentity();
      clearNode(qs("[data-profile-pictures]", this.root)).append(
        this.#pictures(),
      );
    }

    /**
     * The read-only card: avatar, name, email and the field rows.
     * Used by: public/js/pages/profile.js:260 (this.#summary())
     */
    #summary(account) {
      return el(
        "section",
        {
          class: "db-card",
          dataset: { profileView: "" },
          attrs: { "aria-labelledby": "profile-details-title" },
        },
        el(
          "div",
          { class: "db-card__head db-profile__details-head" },
          el(
            "h2",
            { class: "db-card__title", id: "profile-details-title" },
            t("profile.data"),
          ),
          el(
            "button",
            { class: "db-btn", type: "button", dataset: { profileEdit: "" } },
            t("profile.edit"),
          ),
        ),
        // Anonymous per-item callback for ...map(), inside ProfilePage.#summary.
        el(
          "dl",
          { class: "db-profile__details" },
          ...profileFields().map(({ name, label }) =>
            el(
              "div",
              {
                class: `db-profile__detail${name === "bio" ? " db-profile__detail--wide" : ""}`,
              },
              el("dt", {}, label),
              el(
                "dd",
                {
                  class: account[name] ? "" : "db-profile__empty",
                  dataset: { profileValue: name },
                },
                account[name] || t("profile.notProvided"),
              ),
            ),
          ),
        ),
      );
    }

    /**
     * The edit card: the fields, the picture controls and save / cancel.
     * Used by: public/js/pages/profile.js:260 (this.#editor())
     */
    #editor(account) {
      return el(
        "section",
        {
          class: "db-card",
          attrs: { "aria-labelledby": "profile-edit-title" },
        },
        el(
          "div",
          { class: "db-card__head" },
          el(
            "h2",
            { class: "db-card__title", id: "profile-edit-title" },
            t("profile.edit"),
          ),
        ),
        el(
          "form",
          { class: "db-form", dataset: { profileForm: "" } },
          // Anonymous per-item callback for ...map(), inside ProfilePage.#editor.
          ...editableFields().map(({ name, label, type, autocomplete }) =>
            el(
              "label",
              { class: "db-field" },
              label,
              type === "textarea"
                ? el("textarea", {
                    class: "db-input",
                    name,
                    rows: 4,
                    value: account[name] ?? "",
                  })
                : el("input", {
                    class: "db-input",
                    name,
                    type,
                    autocomplete,
                    value: account[name] ?? "",
                    required: name === "name",
                    minLength: name === "name" ? 2 : undefined,
                  }),
            ),
          ),
          el(
            "div",
            { class: "db-detail__actions" },
            el("button", { class: "db-btn", type: "submit" }, t("common.save")),
            el(
              "button",
              {
                class: "db-btn db-btn--ghost",
                type: "button",
                dataset: { profileCancel: "" },
              },
              t("common.cancel"),
            ),
          ),
        ),
      );
    }

    /**
     * Switches between the summary and the editor, keeping an unsaved draft and moving keyboard focus to
     * where it belongs.
     * Used by: public/js/pages/profile.js:55 (this.#showDetails()), public/js/pages/profile.js:56 (this.#showDetails()), public/js/pages/profile.js:85 (this.#showDetails()), public/js/pages/profile.js:296 (this.#showDetails())
     */
    #showDetails(editing, moveFocus = false) {
      const account = Auth.instance.current;
      const panel = qs("[data-profile-details]", this.root);
      clearNode(panel).append(
        editing ? this.#editor(account) : this.#summary(account),
      );
      if (moveFocus)
        qs(editing ? '[name="name"]' : "[data-profile-edit]", panel).focus();
    }

    /**
     * Paints the page: the summary or the editor, the pictures, the sign-out button and the danger zone.
     * Used by: public/js/pages/profile.js:45 (this.render())
     */
    render() {
      const account = Auth.instance.current;

      clearNode(this.root).append(
        el(
          "div",
          { class: "db-page__head" },
          el("h1", { class: "db-page__title" }, t("profile.title")),
          el("p", { class: "db-page__subtitle" }, t("profile.subtitle")),
        ),
        el(
          "div",
          { class: "db-profile" },
          el(
            "section",
            { class: "db-card db-profile__identity" },
            el(
              "span",
              {
                class: "db-avatar db-avatar--xl",
                dataset: { profileAvatar: "" },
              },
              Pictures.avatarNode(96),
            ),
            el(
              "h2",
              { class: "db-profile__name", dataset: { profileName: "" } },
              account.name,
            ),
            el("p", { class: "db-profile__email" }, account.email),
            el(
              "p",
              { class: "db-item__meta" },
              t("profile.memberSince", { date: date(account.createdAt) }),
            ),
            el(
              "button",
              {
                class: "db-btn db-btn--ghost db-profile__signout",
                type: "button",
                dataset: { signout: "" },
              },
              t("common.signout"),
            ),
          ),
          el("div", {
            class: "db-profile__account",
            dataset: { profileDetails: "" },
          }),
          el(
            "section",
            { class: "db-card db-profile__gallery" },
            el("h2", { class: "db-card__title" }, t("profile.pictures")),
            el("p", { class: "db-card__hint" }, t("profile.picturesHint")),
            el("div", { dataset: { profilePictures: "" } }, this.#pictures()),
          ),
          el(
            "section",
            { class: "db-card db-card--danger db-profile__danger" },
            el("h2", { class: "db-card__title" }, t("profile.danger")),
            el("p", { class: "db-card__hint" }, t("profile.dangerText")),
            el(
              "div",
              { class: "db-detail__actions" },
              el(
                "button",
                {
                  class: "db-btn db-btn--danger",
                  type: "button",
                  dataset: { deleteAccount: "" },
                },
                t("profile.confirmDelete"),
              ),
            ),
          ),
        ),
      );
      this.#showDetails(false);
    }
  }

  BasePage.boot(ProfilePage);
})();
