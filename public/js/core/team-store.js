// ============================================================
// js/core/team-store.js — the owner's team, per account
//
// One key per account (devboard:team:<accountId>) holding
// { seeded, members[] }. A member is either active or suspended; suspending
// keeps the record and takes the person out of the active list, which is what
// "suspend" means everywhere else in this app.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});
  const { Auth } = DB;

  /**
   * The localStorage key an account's team is stored under.
   * Used by: public/js/core/team-store.js:144 (KEY()), public/js/core/team-store.js:172 (KEY()), public/js/core/entries-store.js:162 (KEY()), public/js/core/entries-store.js:204 (KEY())
   */
  const KEY = (accountId) => `devboard:team:${accountId}`;
  /**
   * The current time as an ISO string for a new or edited member.
   * Used by: public/js/core/team-store.js:95 (stamp()), public/js/core/team-store.js:101 (stamp()), public/js/core/team-store.js:118 (stamp()), public/js/core/team-store.js:155 (stamp()), +4 more in docs/CODE-MAP.md
   */
  const stamp = () => new Date().toISOString();
  /**
   * A new team member id.
   * Used by: public/js/core/team-store.js:101 (newId()), public/js/core/auth.js:175 (newId()), public/js/core/entries-store.js:120 (newId())
   */
  const newId = () =>
    `tm_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  /**
   * The team members stored per account: list, create, edit, suspend, restore and delete.
   * Used by: public/js/core/team-store.js:43 (Team.#read()), public/js/core/team-store.js:52 (Team.all()), public/js/core/team-store.js:61 (Team.all()), public/js/core/team-store.js:66 (Team.#read()), +28 more in docs/CODE-MAP.md
   */
  class Team {
    /**
     * Active members, then suspended ones, each in name order
     * Used by: public/js/core/team-store.js:52 (Team.all()), public/js/core/team-store.js:61 (Team.all()), public/js/pages/team.js:79 (Team.all())
     */
    static all() {
      // Anonymous per-item callback for .members].sort(), inside Team.all.
      return [...Team.#read().members].sort((a, b) =>
        a.name.localeCompare(b.name),
      );
    }

    /**
     * The members who are not suspended, for the team table and the dashboard.
     * Used by: public/js/pages/dashboard.js:47 (Team.active()), public/js/pages/team.js:206 (Team.active())
     */
    static active() {
      // Anonymous per-item callback for Team.filter(), inside Team.active.
      return Team.all().filter((member) => member.status === "active");
    }

    /**
     * The suspended members, shown in their own table.
     * Used by: public/js/pages/dashboard.js:48 (Team.suspended()), public/js/pages/team.js:208 (Team.suspended())
     */
    static suspended() {
      // Anonymous per-item callback for Team.filter(), inside Team.suspended.
      return Team.all().filter((member) => member.status === "suspended");
    }

    static get(id) {
      // Anonymous per-item callback for .members.find(), inside Team.suspended.
      return Team.#read().members.find((member) => member.id === id) ?? null;
    }

    /**
     * How many members the team has.
     * Used by: no proven call site; same name reached through a variable at public/js/core/pictures.js:62 (x.count (receiver not checked)), public/js/core/pictures.js:68 (x.count (receiver not checked)), +6 more in docs/CODE-MAP.md
     */
    static count() {
      return Team.#read().members.length;
    }

    /**
     * Creates when `id` is empty, updates when it is not
     * Used by: public/js/views/team-form.js:69 (Team.save())
     */
    static save(fields, id = "") {
      const data = Team.#read();
      const clean = {
        name: String(fields.name ?? "").trim(),
        role: String(fields.role ?? "").trim(),
        department: String(fields.department ?? "").trim(),
        email: String(fields.email ?? "")
          .trim()
          .toLowerCase(),
        phone: String(fields.phone ?? "").trim(),
        bio: String(fields.bio ?? "").trim(),
      };

      // Anonymous per-item callback for data.members.find(), inside Team.save.
      const found = data.members.find((member) => member.id === id);
      if (found) {
        Object.assign(found, clean, { updatedAt: stamp() });
        Team.#write(data);
        return found;
      }

      const member = {
        id: newId(),
        ...clean,
        status: "active",
        joinedAt: stamp(),
        createdAt: stamp(),
        updatedAt: stamp(),
      };
      data.members.push(member);
      Team.#write(data);
      return member;
    }

    /**
     * Suspending is reversible: the record stays, the status changes
     * Used by: public/js/pages/team-member.js:53 (Team.setStatus()), public/js/pages/team-member.js:57 (Team.setStatus()), public/js/pages/team.js:102 (Team.setStatus())
     */
    static setStatus(id, status) {
      const data = Team.#read();
      // Anonymous per-item callback for data.members.find(), inside Team.setStatus.
      const found = data.members.find((member) => member.id === id);
      if (!found) return null;
      found.status = status === "suspended" ? "suspended" : "active";
      found.updatedAt = stamp();
      Team.#write(data);
      return found;
    }

    /**
     * Deletes one member.
     * Used by: public/js/pages/team-member.js:83 (Team.remove()), public/js/pages/team.js:126 (Team.remove())
     */
    static remove(id) {
      const data = Team.#read();
      // Anonymous per-item callback for data.members.filter(), inside Team.remove.
      data.members = data.members.filter((member) => member.id !== id);
      Team.#write(data);
    }

    /**
     * The first read of an account seeds the five sample members once
     * Used by: public/js/core/team-store.js:43 (Team.#read()), public/js/core/team-store.js:66 (Team.#read()), public/js/core/team-store.js:74 (Team.#read()), public/js/core/team-store.js:82 (Team.#read()), +2 more in docs/CODE-MAP.md
     */
    static #read() {
      const account = Auth.instance.current;
      if (!account) return { members: [] };

      let data = null;
      try {
        data = JSON.parse(localStorage.getItem(KEY(account.id)) || "null");
      } catch {
        data = null;
      }

      if (!data || data.seeded !== true) {
        // Anonymous per-item callback for the list.map(), inside Team.#read.
        const members = structuredClone(DB.Demo.team).map((member, index) => ({
          ...member,
          id: `tm_seed${index + 1}`,
          status: "active",
          joinedAt: stamp(),
          createdAt: stamp(),
          updatedAt: stamp(),
        }));
        data = { seeded: true, members };
        Team.#write(data);
      }
      return data;
    }

    /**
     * Writes this account's team back to localStorage.
     * Used by: public/js/core/team-store.js:96 (Team.#write()), public/js/core/team-store.js:104 (Team.#write()), public/js/core/team-store.js:119 (Team.#write()), public/js/core/team-store.js:131 (Team.#write()), +1 more in docs/CODE-MAP.md
     */
    static #write(data) {
      const account = Auth.instance.current;
      if (!account) return;
      localStorage.setItem(KEY(account.id), JSON.stringify(data));
    }
  }

  Object.assign(DB, { Team });
})();
