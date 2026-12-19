// ============================================================
// js/core/api-client.js — the HTTP layer the ERP mock needs
//
// One service: the databasesample ERP mock. A collection comes back as a bare
// JSON array and the row count sits in the X-Total-Count header, so this class
// reads that header and hands the pages { rows, total }. It only ever reads:
// this build sends no write to any API.
//
// OOP: a class with private fields, a static shared instance and an Error
// subclass that carries the status and a readable message.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { t } = DB;

  const API_BASE =
    "https://databasesample.com/mock/enterprise-resource-planning-system";

  /**
   * An error that carries the HTTP status and a readable message
   * Used by: public/js/core/api-client.js:173 (new ApiError), public/js/core/api-client.js:184 (new ApiError), public/js/core/api-client.js:186 (new ApiError), public/js/core/api-client.js:193 (ApiError (from DB)), +7 more in docs/CODE-MAP.md
   */
  class ApiError extends Error {
    /**
     * Stores the status, URL and code on the error and keeps the original cause, so the caller can tell a
     * timeout from an offline failure.
     * Used by: public/js/core/api-client.js:173 (new ApiError()), public/js/core/api-client.js:184 (new ApiError()), public/js/core/api-client.js:186 (new ApiError())
     */
    constructor(
      message,
      { status = 0, url = "", code = "network", cause = null } = {},
    ) {
      super(message, { cause });
      this.name = "ApiError";
      this.status = status;
      this.url = url;
      this.code = code;
    }

    /**
     * True when the request never reached the server, which is what the message picks up on.
     * Used by: no proven call site; same name reached through a variable at public/js/core/api-client.js:53 (x.isOffline (receiver not checked))
     */
    get isOffline() {
      return this.code === "network";
    }

    /**
     * The sentence shown to the reader for this failure: offline, not found, server error, timeout, or the
     * raw message as a last resort.
     * Used by: no proven call site; same name reached through a variable at public/js/core/base-page.js:82 (x.userMessage (receiver not checked)), public/js/pages/feeds.js:139 (x.userMessage (receiver not checked))
     */
    get userMessage() {
      if (this.isOffline) return t("errors.offline");
      if (this.status === 404) return t("errors.notFound");
      if (this.status >= 500) return t("errors.server");
      return this.message;
    }
  }

  /**
   * A small JSON-over-HTTP client for one base URL: single pages, every page of a collection, and a request
   * history for the devtools.
   * Used by: public/js/core/api-client.js:73 (new ApiClient), public/js/core/api-client.js:193 (ApiClient (from DB)), public/js/core/erp-client.js:40 (DB.ApiClient())
   */
  class ApiClient {
    static #shared = null;

    /**
     * The single shared client for the JSON mock API, created on first use.
     * Used by: no proven call site; same name reached through a variable at public/js/core/feeds-client.js:143 (x.shared (receiver not checked)), public/js/core/feeds-client.js:169 (x.shared (receiver not checked)), +10 more in docs/CODE-MAP.md
     */
    static get shared() {
      if (!ApiClient.#shared) ApiClient.#shared = new ApiClient(API_BASE);
      return ApiClient.#shared;
    }

    #baseUrl;
    #timeout;
    #history = [];

    /**
     * Normalises the base URL to end with a slash and stores the timeout; the trailing slash keeps new URL()
     * from dropping the mock's prefix.
     * Used by: public/js/core/api-client.js:73 (new ApiClient())
     */
    constructor(baseUrl = API_BASE, { timeout = 12000 } = {}) {
      // The trailing slash matters: new URL('tasks', base) replaces the last
      // path segment when the base has none, which drops the mock's prefix
      this.#baseUrl = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
      this.#timeout = timeout;
    }

    /**
     * The base URL this client was built with.
     * Used by: public/js/core/erp-client.js:49 (#api.baseUrl)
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

    get(path, params = {}) {
      return this.#request(this.#url(path, params));
    }

    /**
     * One page of a collection with its total count. @returns {Promise<{rows: Array, total: number, page:
     * number, limit: number}>}
     * Used by: public/js/core/api-client.js:131 (this.page()), public/js/core/api-client.js:138 (this.page())
     */
    async page(path, params = {}) {
      const page = Number(params._page ?? 1);
      const limit = Number(params._limit ?? 10);
      const { data, total } = await this.#request(this.#url(path, params), {
        withMeta: true,
      });
      const rows = Array.isArray(data) ? data : [];
      return {
        rows,
        total: Number.isFinite(total) ? total : rows.length,
        page,
        limit,
      };
    }

    /**
     * Every row of a collection, a few pages at a time
     * Used by: public/js/core/erp-client.js:57 (#api.getAll()), public/js/core/erp-client.js:65 (#api.getAll()), public/js/core/erp-client.js:73 (#api.getAll())
     */
    async getAll(path, { params = {}, limit = 500, maxPages = 10 } = {}) {
      const first = await this.page(path, {
        ...params,
        _page: 1,
        _limit: limit,
      });
      const pages = Math.min(maxPages, Math.ceil(first.total / limit));
      if (pages <= 1) return first.rows;

      const rest = await Promise.all(
        // Anonymous callback inside ApiClient.getAll.
        Array.from({ length: pages - 1 }, (_, index) =>
          this.page(path, { ...params, _page: index + 2, _limit: limit }),
        ),
      );
      // Anonymous per-item callback for first.rows.map(), inside ApiClient.getAll.
      return first.rows.concat(...rest.map((entry) => entry.rows));
    }

    /**
     * Builds the URL with the query string, skipping empty values
     * Used by: public/js/core/api-client.js:110 (this.#url()), public/js/core/api-client.js:121 (this.#url())
     */
    #url(path, params = {}) {
      const url = new URL(String(path).replace(/^\/+/, ""), this.#baseUrl);
      for (const key in params) {
        if (!Object.hasOwn(params, key)) continue;
        const value = params[key];
        if (value === undefined || value === null || value === "") continue;
        url.searchParams.set(key, String(value));
      }
      return url.toString();
    }

    /**
     * Performs the fetch with a timeout, turns a failed response into an ApiError and returns the parsed
     * body, with the total count when asked.
     * Used by: public/js/core/api-client.js:110 (this.#request()), public/js/core/api-client.js:121 (this.#request())
     */
    async #request(url, { withMeta = false } = {}) {
      const controller = new AbortController();
      // Anonymous timer callback for setTimeout(), inside ApiClient.#request.
      const timer = setTimeout(() => controller.abort(), this.#timeout);
      this.#history.push(`GET ${url}`);

      try {
        const response = await fetch(url, {
          method: "GET",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new ApiError(`Request failed with ${response.status}`, {
            status: response.status,
            url,
            code: "http",
          });
        }
        const text = await response.text();
        const data = text ? JSON.parse(text) : null;
        if (!withMeta) return data;
        return {
          data,
          total: Number(response.headers.get("X-Total-Count")) || null,
        };
      } catch (error) {
        if (error instanceof ApiError) throw error;
        if (error.name === "AbortError") {
          throw new ApiError("The request took too long", {
            url,
            code: "timeout",
            cause: error,
          });
        }
        throw new ApiError(error.message, {
          url,
          code: "network",
          cause: error,
        });
      } finally {
        clearTimeout(timer);
      }
    }
  }

  Object.assign(DB, { API_BASE, ApiError, ApiClient });
})();
