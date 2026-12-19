// ============================================================
// js/core/demo-data.js — the samples an account starts with
//
// Four list entries, four content entries, two feed entries and five team
// members, so the pages are not empty on the first visit. Each store copies
// this once, into that account's own keys, and marks the copy as seeded: an
// entry the owner deletes stays deleted, and nothing is ever re-seeded over
// their own work.
//
// The pictures are small SVGs written inline as data URLs. That keeps the
// samples working from disk with no image files to ship.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  /**
   * A 480x300 gradient card with the entry's initial, as a data URL
   * Used by: public/js/core/demo-data.js:40 (swatch()), public/js/core/demo-data.js:46 (swatch()), public/js/core/demo-data.js:52 (swatch()), public/js/core/demo-data.js:58 (swatch()), +3 more in docs/CODE-MAP.md
   */
  function swatch(letter, from, to) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
      </linearGradient></defs>
      <rect width="480" height="300" fill="url(#g)"/>
      <text x="240" y="176" font-family="Inter, sans-serif" font-size="96" font-weight="700"
        fill="rgba(255,255,255,.85)" text-anchor="middle">${letter}</text>
    </svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }

  const lists = [
    {
      category: "product",
      title: "Walnut desk organiser",
      price: "42",
      bio: "Solid walnut, four compartments, felt base.",
      description:
        "Cut and finished in the workshop in Maadi. Holds a notebook, two pens, a phone and a card reader. Each one is oiled by hand, so the grain differs a little.",
      images: [swatch("W", "#7c5a3a", "#b98b5e")],
      extra1: "",
      extra2: "In stock",
    },
    {
      category: "service",
      title: "Brand identity sprint",
      price: "900",
      bio: "Two weeks, one workshop, a full identity.",
      description:
        "A one-week discovery and a one-week design pass: logo, palette, type, and a twelve-page guide the team can actually use. Two rounds of feedback included.",
      images: [swatch("B", "#2f4858", "#6b9ac4")],
      extra1: "",
      extra2: "Booked 2 weeks ahead",
    },
    {
      category: "digital",
      title: "Invoice template pack",
      price: "19",
      bio: "Six templates, spreadsheet and PDF.",
      description:
        "Six invoice layouts with the tax lines already in place, in a spreadsheet and as printable PDFs. Free updates for a year.",
      images: [swatch("I", "#3d5a80", "#98c1d9")],
      extra1: "",
      extra2: "Instant download",
    },
    {
      category: "freelance",
      title: "Landing page build, five days",
      price: "650",
      bio: "Design to deploy, one page, responsive.",
      description:
        "One marketing page taken from a sketch to a live URL: responsive layout, accessible markup, analytics and a form that reaches your inbox. Copywriting is a separate quote.",
      images: [swatch("L", "#5f0f40", "#9a031e")],
      extra1: "",
      extra2: "Two slots in March",
    },
  ];

  const content = [
    {
      category: "article",
      title: "What a small team actually needs from a dashboard",
      description:
        "Six numbers, one list of what changed since yesterday, and a way back to the source. Everything else is a report nobody opens.\n\nThe dashboard in this build follows that rule: one medium box for the feed, four for the counts that move, and two lists that link out.",
      images: [swatch("A", "#1d3557", "#457b9d")],
      extra1: "",
      extra2: "Operations",
    },
    {
      category: "job",
      title: "Hiring: front-end developer, Cairo, hybrid",
      description:
        "Two days a week in the studio in Maadi, three at home. You would own the interface of the client dashboards: HTML, SCSS, plain JavaScript, and an eye for the empty state.\n\nSend a link to something you built and a paragraph on what you would change about it.",
      images: [],
      extra1: "",
      extra2: "Closes 30 January",
    },
    {
      category: "event",
      title: "Open studio evening, 12 March",
      description:
        "The workshop is open from six: the new organiser range on the benches, the identity work pinned to the wall, and coffee. No slides.",
      images: [swatch("E", "#264653", "#2a9d8f")],
      extra1: "",
      extra2: "Maadi, Cairo",
    },
    {
      category: "news",
      title: "We moved to a bigger floor",
      description:
        "Same building, one floor up. The workshop now has a window, which the finishing bench has wanted for two years.",
      images: [swatch("N", "#3d405b", "#81b29a")],
      extra1: "",
      extra2: "",
    },
  ];

  const mine = [
    {
      category: "note",
      title: "Spring price list is up",
      description:
        "The organiser range goes up by about four percent from March: the walnut supplier moved first. Everything quoted before the end of February is held.",
      images: [],
      extra1: "",
      extra2: "",
    },
    {
      category: "link",
      title: "Reading: accessible forms, field by field",
      description:
        "A checklist that survives a real audit. The part on error messages is the part most forms get wrong.",
      images: [],
      extra1: "https://example.com/accessible-forms",
      extra2: "",
    },
  ];

  const team = [
    {
      name: "Yasmin Adel",
      role: "Studio manager",
      department: "Operations",
      email: "yasmin.adel@example.com",
      phone: "+20 100 555 0110",
      bio: "Runs the schedule, the quotes and the supplier calls.",
    },
    {
      name: "Hossam Fathy",
      role: "Workshop lead",
      department: "Production",
      email: "hossam.fathy@example.com",
      phone: "+20 100 555 0111",
      bio: "Finishing, joinery, and the reason the organiser fits together.",
    },
    {
      name: "Menna Sherif",
      role: "Designer",
      department: "Design",
      email: "menna.sherif@example.com",
      phone: "+20 100 555 0112",
      bio: "Identity work and the print files that come with it.",
    },
    {
      name: "Ali Gamal",
      role: "Developer",
      department: "Design",
      email: "ali.gamal@example.com",
      phone: "+20 100 555 0113",
      bio: "Client dashboards, and the forms nobody has to explain twice.",
    },
    {
      name: "Rana Youssef",
      role: "Bookkeeper",
      department: "Operations",
      email: "rana.youssef@example.com",
      phone: "+20 100 555 0114",
      bio: "Invoices, the tax file, and the monthly close.",
    },
  ];

  Object.assign(DB, {
    Demo: { swatch, entries: { lists, content, mine }, team },
  });
})();
