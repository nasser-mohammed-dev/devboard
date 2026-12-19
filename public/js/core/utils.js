// ============================================================
// js/core/utils.js — DOM helpers every page uses
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  /**
   * One element, or null
   * Used by: public/js/core/account-menu.js:118 (qs (passed as a value)), public/js/core/base-page.js:28 (qs()), public/js/core/layout.js:43 (qs()), public/js/core/layout.js:44 (qs()), +72 more in docs/CODE-MAP.md
   */
  const qs = (selector, root = document) => root.querySelector(selector);

  /**
   * A real array of elements, so forEach and map work everywhere
   * Used by: public/js/core/utils.js:80 (qsa (passed as a value))
   */
  const qsa = (selector, root = document) =>
    Array.from(root.querySelectorAll(selector));

  /**
   * Builds an element in one call: el('button', { class: 'btn', onClick }, 'Save') Props starting with 'on'
   * become listeners, `dataset` and `attrs` are expanded, everything else is a property.
   * Used by: public/js/core/utils.js:80 (el (passed as a value)), public/js/core/account-menu.js:46 (el()), public/js/core/account-menu.js:47 (el()), public/js/core/account-menu.js:48 (el()), +544 more in docs/CODE-MAP.md
   */
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (value === null || value === undefined || value === false) continue;
      if (key === "class") node.className = value;
      else if (key === "dataset") Object.assign(node.dataset, value);
      else if (key === "attrs") {
        for (const [name, attr] of Object.entries(value)) {
          if (attr !== null && attr !== undefined)
            node.setAttribute(name, String(attr));
        }
      } else if (key === "text") node.textContent = value;
      else if (key.startsWith("on") && typeof value === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else node[key] = value;
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      node.append(
        child instanceof Node ? child : document.createTextNode(String(child)),
      );
    }
    return node;
  }

  /**
   * Empties a node and returns it, so a repaint reads clearNode(host).append(...).
   * Used by: public/js/core/utils.js:80 (clearNode (passed as a value)), public/js/core/account-menu.js:45 (clearNode()), public/js/core/account-menu.js:55 (clearNode()), public/js/core/base-page.js:66 (clearNode()), +35 more in docs/CODE-MAP.md
   */
  const clearNode = (node) => {
    while (node.firstChild) node.removeChild(node.firstChild);
    return node;
  };

  /**
   * Waits until the user stops typing
   * Used by: public/js/core/utils.js:80 (debounce (passed as a value)), public/js/pages/feeds.js:61 (debounce()), public/js/pages/my-feeds.js:48 (debounce()), public/js/pages/team.js:46 (debounce()), +7 more in docs/CODE-MAP.md
   */
  function debounce(fn, wait = 300) {
    let timer = null;
    // Anonymous callback inside debounce.
    return (...args) => {
      clearTimeout(timer);
      // Anonymous timer callback for setTimeout(), inside debounce.
      timer = setTimeout(() => fn(...args), wait);
    };
  }

  /**
   * Escapes text that is put into an HTML string rather than built as a node.
   * Used by: public/js/core/utils.js:80 (escapeHtml (passed as a value))
   */
  const escapeHtml = (text = "") =>
    // Anonymous callback passed to replace(), inside escapeHtml.
    String(text).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );

  Object.assign(DB, { qs, qsa, el, clearNode, debounce, escapeHtml });
})();
