// ============================================================
// js/core/feeds-client.js — the six read-only sources, in one shape
//
// Four sources answer in four different shapes, so every one of them leaves
// here as the same item and the page never learns where it came from:
//
//   { source, id, title, subtitle, text, image, price, tags, date, href }
//
// The six are: users and products (DummyJSON), projects and tasks (the ERP
// mock), tech (Hacker News) and events (example-data.com). They are public,
// free, rate-limited and carry no uptime promise, so each read has a short
// timeout, keeps its last good answer in localStorage, and hands the page a
// marked copy when the source cannot be reached. A cached copy is never
// presented as live: `stale` is set and the page says so.
//
// Nothing in this file writes: the whole feed surface is read-only.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  const HN = "https://hacker-news.firebaseio.com/v0";
  const EVENTS = "https://example-data.com/api/v1/events";
  const TIMEOUT = 8000;
  const CACHE_PREFIX = "devboard:cache:feed:";

  /** The six sources, in the order the tabs show them */
  const SOURCES = [
    {
      key: "users",
      icon: "group",
      label: "feeds.tab.users",
      api: "DummyJSON API",
    },
    {
      key: "products",
      icon: "inventory_2",
      label: "feeds.tab.products",
      api: "DummyJSON API",
    },
    {
      key: "projects",
      icon: "workspace_premium",
      label: "feeds.tab.projects",
      api: "ERP mock",
    },
    {
      key: "tasks",
      icon: "checklist",
      label: "feeds.tab.tasks",
      api: "ERP mock",
    },
    {
      key: "tech",
      icon: "memory",
      label: "feeds.tab.tech",
      api: "Hacker News API",
    },
    {
      key: "events",
      icon: "event",
      label: "feeds.tab.events",
      api: "example-data.com API",
    },
  ];

  /**
   * One JSON read with its own timeout, so a slow source cannot hold a tab
   * Used by: public/js/core/feeds-client.js:259 (readJson()), public/js/core/feeds-client.js:262 (readJson()), public/js/core/feeds-client.js:287 (readJson())
   */
  async function readJson(url) {
    const controller = new AbortController();
    // Anonymous timer callback for setTimeout(), inside readJson.
    const timer = setTimeout(() => controller.abort(), TIMEOUT);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      if (!response.ok)
        throw new DB.ApiError(`Request failed with ${response.status}`, {
          status: response.status,
          url,
          code: "http",
        });
      return await response.json();
    } catch (error) {
      if (error instanceof DB.ApiError) throw error;
      if (error.name === "AbortError")
        throw new DB.ApiError("The request took too long", {
          url,
          code: "timeout",
        });
      throw new DB.ApiError(error.message, { url, code: "network" });
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * The read-only feeds: six sources (users, products, projects, tasks, tech news, events) fetched from three
   * public mock APIs, cached, and normalised to one item shape.
   * Used by: public/js/core/feeds-client.js:73 (new FeedsClient), public/js/core/feeds-client.js:341 (FeedsClient (from DB)), public/js/pages/dashboard.js:15 (FeedsClient (imported from DB)), public/js/pages/feeds.js:14 (FeedsClient (imported from DB))
   */
  class FeedsClient {
    static #shared = null;

    /**
     * The single shared feeds client, so the cache is shared by every page.
     * Used by: public/js/core/people.js:26 (FeedsClient.shared), public/js/pages/dashboard.js:29 (FeedsClient.shared), public/js/pages/feeds.js:103 (FeedsClient.shared), public/js/pages/feeds.js:132 (FeedsClient.shared)
     */
    static get shared() {
      if (!FeedsClient.#shared) FeedsClient.#shared = new FeedsClient();
      return FeedsClient.#shared;
    }

    /**
     * The source list with its labels, icons and i18n keys. The pages read
     * DB.FEED_SOURCES directly, so this getter is currently unused.
     * Used by: not called anywhere in this project
     */
    static get sources() {
      return SOURCES;
    }

    #cache = new Map();
    #people = null;
    #stale = new Map();

    /**
     * When the copy a tab is showing was saved, or null while it is live
     * Used by: public/js/pages/feeds.js:103 (FeedsClient.shared.staleAt())
     */
    staleAt(key) {
      return this.#stale.get(key) ?? null;
    }

    /**
     * One source: live when it answers, the stored copy when it does not, and a thrown error when there is
     * neither. `force` skips the page cache and asks the source again, which is what the retry button does.
     * Used by: public/js/core/feeds-client.js:129 (this.load()), public/js/pages/feeds.js:132 (FeedsClient.shared.load())
     */
    async load(key, { force = false } = {}) {
      if (!force && this.#cache.has(key)) return this.#cache.get(key);

      try {
        const items = await this.#fetch(key);
        this.#cache.set(key, items);
        this.#stale.delete(key);
        this.#save(key, items);
        return items;
      } catch (error) {
        const stored = this.#stored(key);
        if (!stored) throw error;
        this.#stale.set(key, stored.at);
        this.#cache.set(key, stored.items);
        return stored.items;
      }
    }

    /**
     * Every source at once, for the dashboard counters: null when unavailable
     * Used by: public/js/pages/dashboard.js:29 (FeedsClient.shared.counts())
     */
    async counts() {
      // Anonymous per-item callback for Promise.map(), inside FeedsClient.counts.
      const pairs = await Promise.all(
        SOURCES.map(async ({ key }) => {
          try {
            return [key, (await this.load(key)).length];
          } catch {
            return [key, null];
          }
        }),
      );
      return Object.fromEntries(pairs);
    }

    /**
     * Employees by id, loaded once: projects and tasks both point at one
     * Used by: public/js/core/feeds-client.js:211 (this.employees()), public/js/core/feeds-client.js:235 (this.employees())
     */
    async employees() {
      if (!this.#people) {
        const rows = await DB.ErpClient.shared.employees();
        // Anonymous per-item callback for rows.map(), inside FeedsClient.employees.
        this.#people = new Map(
          rows.map((row) => [String(row.employee_id), row]),
        );
      }
      return this.#people;
    }

    /**
     * Dispatches one source key to the method that knows how to build it.
     * Used by: public/js/core/feeds-client.js:107 (this.#fetch())
     */
    async #fetch(key) {
      if (key === "users") return this.#users();
      if (key === "products") return this.#products();
      if (key === "projects") return this.#projects();
      if (key === "tasks") return this.#tasks();
      if (key === "tech") return this.#tech();
      if (key === "events") return this.#events();
      return [];
    }

    /**
     * DummyJSON users as feed items: name, email, city, picture.
     * Used by: public/js/core/feeds-client.js:155 (this.#users())
     */
    async #users() {
      const { rows } = await DB.DummyClient.shared.users({ limit: 0 });
      // Anonymous per-item callback for rows.map(), inside FeedsClient.#users.
      return rows.map((user) => ({
        source: "users",
        id: String(user.id),
        title: `${user.firstName} ${user.lastName}`,
        subtitle: user.email,
        text: `${user.company?.name ?? ""} · ${user.company?.department ?? ""}`,
        image: user.image,
        price: null,
        tags: [user.role, user.company?.department].filter(Boolean),
        date: "",
        href: "",
      }));
    }

    /**
     * DummyJSON products as feed items: title, price, category, thumbnail.
     * Used by: public/js/core/feeds-client.js:156 (this.#products())
     */
    async #products() {
      const { rows } = await DB.DummyClient.shared.products({ limit: 0 });
      // Anonymous per-item callback for rows.map(), inside FeedsClient.#products.
      return rows.map((product) => ({
        source: "products",
        id: String(product.id),
        title: product.title,
        subtitle: product.category,
        text: product.description,
        image: product.thumbnail,
        price: Number(product.price) || 0,
        tags: [
          product.brand,
          product.rating ? `★ ${Number(product.rating).toFixed(1)}` : "",
        ].filter(Boolean),
        date: "",
        href: "",
      }));
    }

    /**
     * ERP projects as feed items, with the owner's name resolved from the employee list.
     * Used by: public/js/core/feeds-client.js:157 (this.#projects())
     */
    async #projects() {
      const [projects, people] = await Promise.all([
        DB.ErpClient.shared.projects(),
        this.employees(),
      ]);
      // Anonymous per-item callback for projects.map(), inside FeedsClient.#projects.
      return projects.map((project) => {
        const owner = people.get(String(project.employee_id));
        return {
          source: "projects",
          id: String(project.project_id),
          title: project.project_name,
          subtitle: `#${project.project_id}`,
          text: owner
            ? `${owner.first_name} ${owner.last_name} · ${owner.department}`
            : "",
          image: "",
          price: null,
          tags: [project.start_date, project.end_date].filter(Boolean),
          date: project.start_date,
          href: "",
        };
      });
    }

    /**
     * ERP tasks as feed items, with the assignee and the due date.
     * Used by: public/js/core/feeds-client.js:158 (this.#tasks())
     */
    async #tasks() {
      const [tasks, people] = await Promise.all([
        DB.ErpClient.shared.tasks(),
        this.employees(),
      ]);
      // Anonymous per-item callback for tasks.map(), inside FeedsClient.#tasks.
      return tasks.map((task) => {
        const owner = people.get(String(task.employee_id));
        return {
          source: "tasks",
          id: String(task.task_id),
          title: task.task_description,
          subtitle: `#${task.task_id}`,
          text: owner ? `${owner.first_name} ${owner.last_name}` : "",
          image: "",
          price: null,
          tags: [task.status].filter(Boolean),
          date: task.due_date,
          href: "",
        };
      });
    }

    /**
     * Hacker News: the top stories, then one item each, twenty of them
     * Used by: public/js/core/feeds-client.js:159 (this.#tech())
     */
    async #tech() {
      const ids = await readJson(`${HN}/topstories.json`);
      const wanted = (Array.isArray(ids) ? ids : []).slice(0, 20);
      // Anonymous per-item callback for Promise.map(), inside FeedsClient.#tech. Also: catch() handler, inside FeedsClient.#tech.
      const stories = await Promise.all(
        wanted.map((id) => readJson(`${HN}/item/${id}.json`).catch(() => null)),
      );

      // Anonymous per-item callback for stories.map(), inside FeedsClient.#tech.
      return stories.filter(Boolean).map((story) => ({
        source: "tech",
        id: String(story.id),
        title: story.title ?? "",
        subtitle: story.by ? `by ${story.by}` : "",
        text: "",
        image: "",
        price: null,
        tags: [
          t("feeds.points", { count: story.score ?? 0 }),
          story.descendants
            ? t("feeds.comments", { count: story.descendants })
            : "",
        ].filter(Boolean),
        date: story.time ? new Date(story.time * 1000).toISOString() : "",
        href: story.url || `https://news.ycombinator.com/item?id=${story.id}`,
      }));
    }

    /**
     * example-data.com: 25 events with a venue, a start and a head count
     * Used by: public/js/core/feeds-client.js:160 (this.#events())
     */
    async #events() {
      const payload = await readJson(`${EVENTS}?limit=25`);
      const rows = Array.isArray(payload?.data) ? payload.data : [];

      // Anonymous per-item callback for rows.map(), inside FeedsClient.#events.
      return rows.map((event) => ({
        source: "events",
        id: String(event.id),
        title: event.title ?? "",
        subtitle: event.isOnline ? t("feeds.online") : (event.location ?? ""),
        text: event.description ?? "",
        image: "",
        price: null,
        tags: [
          event.isOnline ? t("feeds.online") : "",
          event.attendeeCount
            ? t("feeds.attending", { count: event.attendeeCount })
            : "",
        ].filter(Boolean),
        date: event.startAt ?? "",
        href: "",
      }));
    }

    /**
     * The last good answer for one source, with the moment it was saved
     * Used by: public/js/core/feeds-client.js:113 (this.#stored())
     */
    #stored(key) {
      try {
        const raw = JSON.parse(
          localStorage.getItem(`${CACHE_PREFIX}${key}`) || "null",
        );
        if (!raw || !Array.isArray(raw.items) || raw.items.length === 0)
          return null;
        return raw;
      } catch {
        return null;
      }
    }

    /**
     * Stores one source's items and the fetch time, so the next visit can show them while it refreshes.
     * Used by: public/js/core/feeds-client.js:110 (this.#save())
     */
    #save(key, items) {
      try {
        localStorage.setItem(
          `${CACHE_PREFIX}${key}`,
          JSON.stringify({ at: Date.now(), items }),
        );
      } catch {
        // A full quota costs the cache, never the page: the live answer stands
      }
    }
  }

  /**
   * A local alias of the translate helper, so this file's item builders read shorter.
   * Used by: public/js/core/feeds-client.js:274 (t()), public/js/core/feeds-client.js:275 (t()), public/js/core/feeds-client.js:295 (t()), public/js/core/feeds-client.js:300 (t()), +349 more in docs/CODE-MAP.md
   */
  const t = (key, vars) => DB.t(key, vars);

  Object.assign(DB, { FeedsClient, FEED_SOURCES: SOURCES });
})();
