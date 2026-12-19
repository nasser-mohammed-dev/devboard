// ============================================================
// js/core/auth.js — the local account
//
// There is no auth server: the account lives in localStorage, the password is
// stored as a salted SHA-256 hash, and the session is the account id. That is
// enough to demonstrate a real sign-up, sign-in and gate, and it is honest
// about being browser-local.
//
// The account is also the root of everything the owner keeps: the pictures
// (core/pictures.js) and the stars (core/favorites-store.js) hang off it. Both
// write through commit(), so there is one place that saves an account.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { t } = DB;

  const STORAGE = {
    accounts: "devboard:accounts",
    session: "devboard:session",
  };
  const { EMAIL_RE, isLongEnough, isPassword } = DB.Validation;

  /**
   * A code the form can turn into a sentence, never a sentence itself
   * Used by: public/js/core/auth.js:166 (new AuthError), public/js/core/auth.js:167 (new AuthError), public/js/core/auth.js:168 (new AuthError), public/js/core/auth.js:170 (new AuthError), +7 more in docs/CODE-MAP.md
   */
  class AuthError extends Error {
    /**
     * Takes the i18n key of the message instead of a sentence, so the same error reads in English or French.
     * Used by: public/js/core/auth.js:166 (new AuthError()), public/js/core/auth.js:167 (new AuthError()), public/js/core/auth.js:168 (new AuthError()), public/js/core/auth.js:170 (new AuthError()), +5 more in docs/CODE-MAP.md
     */
    constructor(code) {
      // No message on purpose: an own `message` would shadow the getter below
      super();
      this.name = "AuthError";
      this.code = code;
    }

    /**
     * Translates the stored key at the moment the error is shown, not when it was thrown.
     * Used by: no proven call site; same name reached through a variable at public/js/core/api-client.js:56 (x.message (receiver not checked)), public/js/core/api-client.js:186 (x.message (receiver not checked)), +12 more in docs/CODE-MAP.md
     */
    get message() {
      const keys = {
        nameRequired: "login.error.name",
        invalidEmail: "login.error.email",
        weakPassword: "login.error.password",
        emailTaken: "login.error.taken",
        noAccount: "login.error.noAccount",
        imageLimit: "profile.error.limit",
        notSignedIn: "errors.signIn",
      };
      return t(keys[this.code] ?? "errors.generic");
    }
  }

  /**
   * Trims and lowercases an address so the same person cannot register twice with different capitals.
   * Used by: public/js/core/auth.js:165 (normalizeEmail()), public/js/core/auth.js:202 (normalizeEmail())
   */
  const normalizeEmail = (email) => String(email).trim().toLowerCase();
  /**
   * A short unique id with a prefix, for accounts, entries and team members.
   * Used by: public/js/core/auth.js:175 (newId()), public/js/core/entries-store.js:120 (newId()), public/js/core/team-store.js:101 (newId())
   */
  const newId = (prefix) =>
    `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  /**
   * A random salt for the password digest, so two accounts with the same password do not store the same hash.
   * Used by: public/js/core/auth.js:172 (makeSalt())
   */
  const makeSalt = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");

  /**
   * SHA-256 of salt + password, as hex. The password itself is never stored.
   * Used by: public/js/core/auth.js:182 (digest()), public/js/core/auth.js:204 (digest())
   */
  async function digest(salt, password) {
    const bytes = new TextEncoder().encode(`${salt}:${password}`);
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    // Anonymous callback passed to from(), inside digest.
    return Array.from(new Uint8Array(hash), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
  }

  /**
   * The account store: registration, sign-in, sign-out, profile edits, favourites and pictures, all kept in
   * localStorage per account.
   * Used by: public/js/core/auth.js:98 (new Auth), public/js/core/auth.js:117 (Auth.instance), public/js/core/auth.js:191 (Auth.#emit()), public/js/core/auth.js:206 (Auth.#emit()), +39 more in docs/CODE-MAP.md
   */
  class Auth {
    static #instance = null;
    static #listeners = new Set();

    /**
     * The single Auth object every page shares.
     * Used by: public/js/core/auth.js:117 (Auth.instance), public/js/core/account-menu.js:42 (Auth.instance), public/js/core/account-menu.js:111 (Auth.instance), public/js/core/base-page.js:27 (Auth.instance), +23 more in docs/CODE-MAP.md
     */
    static get instance() {
      if (!Auth.#instance) Auth.#instance = new Auth();
      return Auth.#instance;
    }

    /**
     * Subscribes to account changes and returns the function that unsubscribes.
     * Used by: not called anywhere in this project
     */
    static onChange(listener) {
      Auth.#listeners.add(listener);
      // Anonymous callback inside Auth.onChange.
      return () => Auth.#listeners.delete(listener);
    }

    /**
     * Tells every subscriber the account changed, so the header chip and the open page can repaint.
     * Used by: public/js/core/auth.js:191 (Auth.#emit()), public/js/core/auth.js:206 (Auth.#emit()), public/js/core/auth.js:216 (Auth.#emit()), public/js/core/auth.js:250 (Auth.#emit())
     */
    static #emit() {
      for (const listener of Auth.#listeners) listener(Auth.instance.current);
    }

    /**
     * Every account stored in this browser, or an empty list if the stored JSON is unreadable.
     * Used by: no proven call site; same name reached through a variable at public/js/core/auth.js:126 (x.accounts (receiver not checked)), public/js/core/auth.js:138 (x.accounts (receiver not checked)), +6 more in docs/CODE-MAP.md
     */
    get accounts() {
      try {
        const stored = JSON.parse(
          localStorage.getItem(STORAGE.accounts) || "[]",
        );
        return Array.isArray(stored) ? stored : [];
      } catch {
        return [];
      }
    }

    /**
     * Writes the account list back to localStorage. The one place that does.
     * Used by: public/js/core/auth.js:189 (this.#save()), public/js/core/auth.js:249 (this.#save()), public/js/core/auth.js:262 (this.#save())
     */
    #save(accounts) {
      localStorage.setItem(STORAGE.accounts, JSON.stringify(accounts));
    }

    /**
     * The signed-in account, or null
     * Used by: public/js/core/auth.js:117 (Auth.instance.current), public/js/core/account-menu.js:42 (Auth.instance.current), public/js/core/entries-store.js:157 (Auth.instance.current), public/js/core/entries-store.js:202 (Auth.instance.current), +10 more in docs/CODE-MAP.md
     */
    get current() {
      const id = JSON.parse(localStorage.getItem(STORAGE.session) || "null");
      // Anonymous per-item callback for this.accounts.find(), inside Auth.current.
      return this.accounts.find((account) => account.id === id) ?? null;
    }

    /**
     * Whether there is a signed-in account, which is what the page guard and the star button check.
     * Used by: public/js/core/base-page.js:55 (auth.isSignedIn), public/js/core/star.js:76 (Auth.instance.isSignedIn)
     */
    get isSignedIn() {
      return this.current !== null;
    }

    /**
     * Validates the fields, then creates the account and signs it in
     * Used by: no proven call site; same name reached through a variable at public/js/pages/login.js:129 (x.register() (receiver not checked)), public/js/pages/register.js:114 (x.register() (receiver not checked))
     */
    async register({ name = "", email = "", password = "" } = {}) {
      const cleanName = String(name).trim();
      const cleanEmail = normalizeEmail(email);
      if (!isLongEnough(cleanName)) throw new AuthError("nameRequired");
      if (!EMAIL_RE.test(cleanEmail)) throw new AuthError("invalidEmail");
      if (!isPassword(password)) throw new AuthError("weakPassword");
      // Anonymous per-item callback for this.accounts.some(), inside Auth.register.
      if (this.accounts.some((account) => account.email === cleanEmail))
        throw new AuthError("emailTaken");

      const salt = makeSalt();
      const now = new Date().toISOString();
      const account = {
        id: newId("acc"),
        name: cleanName,
        email: cleanEmail,
        phone: "",
        city: "",
        bio: "",
        salt,
        passwordHash: await digest(salt, password),
        images: [],
        favorites: [],
        createdAt: now,
        updatedAt: now,
      };

      this.#save([...this.accounts, account]);
      localStorage.setItem(STORAGE.session, JSON.stringify(account.id));
      Auth.#emit();
      return account;
    }

    /**
     * Checks an email and password against the stored digest and signs the account in, or throws AuthError
     * with the reason.
     * Used by: no proven call site; same name reached through a variable at public/js/pages/login.js:132 (x.login() (receiver not checked))
     */
    async login(email, password) {
      // Anonymous per-item callback for this.accounts.find(), inside Auth.login.
      const account = this.accounts.find(
        (item) => item.email === normalizeEmail(email),
      );
      if (!account) throw new AuthError("noAccount");
      if ((await digest(account.salt, password)) !== account.passwordHash)
        throw new AuthError("noAccount");
      localStorage.setItem(STORAGE.session, JSON.stringify(account.id));
      Auth.#emit();
      return account;
    }

    /**
     * Clears the session and notifies subscribers. The account itself stays in the browser.
     * Used by: public/js/core/auth.js:263 (this.signOut()), public/js/core/account-menu.js:111 (Auth.instance.signOut()), public/js/pages/profile.js:124 (Auth.instance.signOut()), public/js/pages/settings.js:55 (Auth.instance.signOut()), +1 more in docs/CODE-MAP.md
     */
    signOut() {
      localStorage.removeItem(STORAGE.session);
      Auth.#emit();
    }

    /**
     * Applies the profile fields, then keeps the account in step
     * Used by: public/js/pages/profile.js:82 (Auth.instance.update())
     */
    update(fields) {
      // Anonymous callback passed to commit(), inside Auth.update.
      return this.commit((account) => {
        for (const key of ["name", "phone", "city", "bio"]) {
          if (fields[key] !== undefined)
            account[key] = String(fields[key]).trim();
        }
        if (account.name.length < 2) throw new AuthError("nameRequired");
      });
    }

    /**
     * The one way an account is written: mutate a copy of the signed-in account, save it, and tell every
     * listener. The picture store and the favorites store go through here instead of touching localStorage.
     * Used by: public/js/core/auth.js:225 (this.commit()), public/js/core/favorites-store.js:76 (Auth.instance.commit()), public/js/core/favorites-store.js:101 (Auth.instance.commit()), public/js/core/pictures.js:72 (Auth.instance.commit()), +2 more in docs/CODE-MAP.md
     */
    commit(mutate) {
      const current = this.current;
      if (!current) throw new AuthError("notSignedIn");
      // Anonymous per-item callback for this.accounts.map(), inside Auth.commit.
      const accounts = this.accounts.map((account) => {
        if (account.id !== current.id) return account;
        const copy = structuredClone(account);
        mutate(copy);
        copy.updatedAt = new Date().toISOString();
        return copy;
      });
      this.#save(accounts);
      Auth.#emit();
      return this.current;
    }

    /**
     * Deletes the signed-in account, its pictures and its session from this browser.
     * Used by: public/js/pages/profile.js:147 (Auth.instance.removeAccount())
     */
    removeAccount() {
      const current = this.current;
      if (!current) return;
      // Anonymous per-item callback for this.accounts.filter(), inside Auth.removeAccount.
      this.#save(this.accounts.filter((account) => account.id !== current.id));
      this.signOut();
    }
  }

  /**
   * The page a visitor wanted, kept across the sign-in round trip
   * Used by: public/js/core/auth.js:287 (nextPage (passed as a value)), public/js/pages/login.js:110 (nextPage()), public/js/pages/login.js:135 (nextPage()), public/js/pages/register.js:77 (nextPage()), +3 more in docs/CODE-MAP.md
   */
  const nextPage = (
    search = window.location.search,
    fallback = "index.html",
  ) => {
    const wanted = new URLSearchParams(search).get("next");
    return wanted && /^[a-z-]+\.html$/.test(wanted) ? wanted : fallback;
  };

  /**
   * The sign-in URL carrying where to come back to, so a guard can send a visitor there and return them.
   * Used by: public/js/core/auth.js:287 (loginUrl (passed as a value)), public/js/core/account-menu.js:94 (loginUrl()), public/js/core/settings.js:112 (loginUrl()), public/js/pages/register.js:77 (loginUrl()), +3 more in docs/CODE-MAP.md
   */
  const loginUrl = (next = "") =>
    next ? `login.html?next=${encodeURIComponent(next)}` : "login.html";
  /**
   * The create-account URL carrying where to come back to.
   * Used by: public/js/core/auth.js:287 (registerUrl (passed as a value)), public/js/core/settings.js:121 (registerUrl()), public/js/pages/login.js:110 (registerUrl()), public/js/core/settings.js:14 (registerUrl (imported from DB)), +1 more in docs/CODE-MAP.md
   */
  const registerUrl = (next = "") =>
    next ? `register.html?next=${encodeURIComponent(next)}` : "register.html";

  Object.assign(DB, { Auth, AuthError, loginUrl, registerUrl, nextPage });
})();
