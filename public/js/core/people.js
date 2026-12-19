// ============================================================
// js/core/people.js — the users of the feed, and where they came from
//
// Two sources put people in the feed: the DummyJSON users, and the ERP
// employees who own a project or hold a task. A person can appear in more than
// one section, so the rows are merged by email and each one carries the
// category it belongs to and the sections it was seen in.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  /**
   * One row per person across the four sources: the same human from the shop, the ERP and the task list
   * merged by email address.
   * Used by: public/js/core/people.js:98 (People (from DB)), public/js/pages/users.js:35 (People.all()), public/js/pages/users.js:14 (People (imported from DB))
   */
  class People {
    /**
     * [{ id, name, email, city, category, sections, image }]
     * Used by: public/js/pages/users.js:35 (People.all())
     */
    static async all() {
      const feeds = DB.FeedsClient.shared;
      const [users, projects, tasks, employees] = await Promise.all([
        // Anonymous then() handler, inside People.all.
        DB.DummyClient.shared.users({ limit: 0 }).then((page) => page.rows),
        DB.ErpClient.shared.projects(),
        DB.ErpClient.shared.tasks(),
        feeds.employees(),
      ]);

      const byEmail = new Map();
      /**
       * Adds one row to the merge map, or extends the existing person's section list when the email is
       * already known.
       * Used by: public/js/core/people.js:52 (add()), public/js/core/people.js:66 (add()), public/js/core/people.js:81 (add()), public/js/core/pictures.js:61 (add())
       */
      const add = (row) => {
        const key = row.email.toLowerCase();
        const found = byEmail.get(key);
        if (found) {
          if (!found.sections.includes(row.section))
            found.sections.push(row.section);
          return;
        }
        byEmail.set(key, { ...row, sections: [row.section] });
      };

      for (const user of users) {
        add({
          id: `u${user.id}`,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          city: user.address?.city ?? "",
          category: user.company?.department || user.role || "",
          section: "users",
          image: user.image,
        });
      }

      for (const project of projects) {
        const owner = employees.get(String(project.employee_id));
        if (owner) {
          add({
            id: `e${owner.employee_id}`,
            name: `${owner.first_name} ${owner.last_name}`,
            email: owner.email,
            city: "",
            category: owner.department,
            section: "projects",
            image: "",
          });
        }
      }

      for (const task of tasks) {
        const owner = employees.get(String(task.employee_id));
        if (owner) {
          add({
            id: `e${owner.employee_id}`,
            name: `${owner.first_name} ${owner.last_name}`,
            email: owner.email,
            city: "",
            category: owner.department,
            section: "tasks",
            image: "",
          });
        }
      }

      // Anonymous per-item callback for [...byEmail.sort(), inside add.
      return [...byEmail.values()].sort((a, b) => a.name.localeCompare(b.name));
    }
  }

  Object.assign(DB, { People });
})();
