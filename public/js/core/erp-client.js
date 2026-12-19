// ============================================================
// js/core/erp-client.js — the ERP mock, by resource
//
// The ERP mock answers a collection as a bare JSON array with the row count in
// the X-Total-Count header, which is exactly what core/api-client.js reads.
// This module is the only place that knows the mock's paths, so no page builds
// a URL and no page carries a base URL of its own.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  const ERP_BASE =
    "https://databasesample.com/mock/enterprise-resource-planning-system";

  /**
   * The client for the ERP mock: projects, tasks and employees, read through the JSON client a page at a
   * time.
   * Used by: public/js/core/erp-client.js:30 (new ErpClient), public/js/core/erp-client.js:92 (ErpClient (from DB))
   */
  class ErpClient {
    static #shared = null;

    /**
     * The single shared ERP client.
     * Used by: public/js/core/feeds-client.js:143 (ErpClient.shared), public/js/core/feeds-client.js:211 (ErpClient.shared), public/js/core/feeds-client.js:235 (ErpClient.shared), public/js/core/people.js:30 (ErpClient.shared), +1 more in docs/CODE-MAP.md
     */
    static get shared() {
      if (!ErpClient.#shared) ErpClient.#shared = new ErpClient();
      return ErpClient.#shared;
    }

    #api;

    /**
     * Takes the JSON client to read through, so a test can hand in a different one.
     * Used by: public/js/core/erp-client.js:30 (new ErpClient())
     */
    constructor(api = new DB.ApiClient(ERP_BASE)) {
      this.#api = api;
    }

    /**
     * The base URL of the ERP API behind this client.
     * Used by: no proven call site; same name reached through a variable at public/js/core/erp-client.js:49 (x.baseUrl (receiver not checked))
     */
    get baseUrl() {
      return this.#api.baseUrl;
    }

    /**
     * 172 projects, every page of them
     * Used by: public/js/core/feeds-client.js:211 (ErpClient.shared.projects()), public/js/core/people.js:30 (ErpClient.shared.projects())
     */
    projects() {
      return this.#api.getAll("projects");
    }

    /**
     * 240 tasks, every page of them
     * Used by: public/js/core/feeds-client.js:235 (ErpClient.shared.tasks()), public/js/core/people.js:31 (ErpClient.shared.tasks())
     */
    tasks() {
      return this.#api.getAll("tasks");
    }

    /**
     * 100 employees
     * Used by: public/js/core/feeds-client.js:143 (ErpClient.shared.employees())
     */
    employees() {
      return this.#api.getAll("employees");
    }

    /**
     * A task row carries task_id, employee_id, task_description, status and due_date and nothing else: there
     * is no project reference, so a task cannot be asked for by project. The feed shows the task and its
     * owner.
     * Used by: not called anywhere in this project
     */
    tasksOf(employeeId) {
      return (
        this.#api
          .get("tasks", { employee_id: employeeId, _limit: 50 })
          // Anonymous then() handler, inside ErpClient.tasksOf.
          .then((rows) => (Array.isArray(rows) ? rows : []))
          // Anonymous catch() handler, inside ErpClient.tasksOf.
          .catch(() => [])
      );
    }
  }

  Object.assign(DB, { ERP_BASE, ErpClient });
})();
