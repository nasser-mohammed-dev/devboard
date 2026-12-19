// ============================================================
// js/core/dummy-client.js — the shop API
//
// DummyJSON answers a collection inside an envelope: { products, total, skip,
// limit }, and one item as a bare object. That shape is nothing like the ERP
// mock's bare array plus X-Total-Count header, which is why this source has
// its own client instead of one client with two base URLs.
//
// DummyJSON does answer POST, PUT and DELETE. This build never calls them: the
// two resources below are the only ones the app reads, and both are GET.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  const DUMMY_BASE = "https://dummyjson.com";

  /** The key DummyJSON wraps a collection in, per resource */
  const ENVELOPE = { products: "products", users: "users" };

  /**
   * The client for the DummyJSON mock shop: products and users, unwrapped from that API's envelope shape.
   * Used by: public/js/core/dummy-client.js:35 (new DummyClient), public/js/core/dummy-client.js:139 (DummyClient (from DB))
   */
  class DummyClient {
    static #shared = null;

    /**
     * The single shared DummyJSON client.
     * Used by: public/js/core/feeds-client.js:169 (DummyClient.shared), public/js/core/feeds-client.js:190 (DummyClient.shared), public/js/core/people.js:29 (DummyClient.shared)
     */
    static get shared() {
      if (!DummyClient.#shared)
        DummyClient.#shared = new DummyClient(DUMMY_BASE);
      return DummyClient.#shared;
    }

    #baseUrl;
    #timeout;
    #history = [];

    /**
     * Stores the base URL and the timeout, normalising the trailing slash.
     * Used by: public/js/core/dummy-client.js:35 (new DummyClient())
     */
    constructor(baseUrl = DUMMY_BASE, { timeout = 12000 } = {}) {
      this.#baseUrl = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
      this.#timeout = timeout;
    }

    /**
     * The base URL of the mock shop API.
     * Used by: no proven call site; same name reached through a variable at public/js/core/erp-client.js:49 (x.baseUrl (receiver not checked))
     */
    get baseUrl() {
      return this.#baseUrl;
    }

    /**
     * The latest requests, handy from the console while debugging
     * Used by: not called anywhere in this project
     */
    get history() {
      return [...this.#history];
    }

    /**
     * 194 products; limit: 0 asks for every one of them
     * Used by: public/js/core/feeds-client.js:190 (DummyClient.shared.products())
     */
    products(params = {}) {
      return this.#collection("products", params);
    }

    /**
     * 208 users; limit: 0 asks for every one of them
     * Used by: public/js/core/feeds-client.js:169 (DummyClient.shared.users()), public/js/core/people.js:29 (DummyClient.shared.users())
     */
    users(params = {}) {
      return this.#collection("users", params);
    }

    /**
     * One collection, unwrapped: { rows, total }
     * Used by: public/js/core/dummy-client.js:73 (this.#collection()), public/js/core/dummy-client.js:81 (this.#collection())
     */
    async #collection(key, params = {}) {
      const data = await this.#request(key, params);
      const rows = Array.isArray(data?.[ENVELOPE[key]])
        ? data[ENVELOPE[key]]
        : [];
      return { rows, total: Number(data?.total ?? rows.length) };
    }

    /**
     * Builds the request URL with its query string.
     * Used by: public/js/core/dummy-client.js:112 (this.#url())
     */
    #url(path, params = {}) {
      const url = new URL(String(path).replace(/^\/+/, ""), this.#baseUrl);
      for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === "") continue;
        url.searchParams.set(key, String(value));
      }
      return url.toString();
    }

    /**
     * Performs the fetch with a timeout and a readable failure, the same way the JSON client does.
     * Used by: public/js/core/dummy-client.js:89 (this.#request())
     */
    async #request(path, params = {}) {
      const url = this.#url(path, params);
      const controller = new AbortController();
      // Anonymous timer callback for setTimeout(), inside DummyClient.#request.
      const timer = setTimeout(() => controller.abort(), this.#timeout);
      this.#history.push(`GET ${url}`);

      try {
        const response = await fetch(url, {
          method: "GET",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new DB.ApiError(`Request failed with ${response.status}`, {
            status: response.status,
            url,
            code: "http",
          });
        }
        const text = await response.text();
        return text ? JSON.parse(text) : null;
      } catch (error) {
        if (error instanceof DB.ApiError) throw error;
        if (error.name === "AbortError") {
          throw new DB.ApiError("The request took too long", {
            url,
            code: "timeout",
            cause: error,
          });
        }
        throw new DB.ApiError(error.message, {
          url,
          code: "network",
          cause: error,
        });
      } finally {
        clearTimeout(timer);
      }
    }
  }

  Object.assign(DB, { DUMMY_BASE, DummyClient });
})();
