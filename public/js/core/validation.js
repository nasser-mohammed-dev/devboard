// ============================================================
// js/core/validation.js — the rules a form is checked against
//
// Every pattern lives here, so the sign-in form, the registration form, the
// profile form, the entry form and the picture picker share one RegExp each
// instead of repeating them.
// ============================================================
// Anonymous module body: runs as soon as this script loads.
(function () {
  "use strict";

  const DB = (window.DB = window.DB || {});

  const Validation = {
    MIN_PASSWORD: 8,
    NAME_MIN: 2,
    TITLE_MIN: 3,
    EMAIL_RE: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i,
    // At least eight characters, at least one letter and at least one digit
    PASSWORD_RE: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
    IMAGE_TYPE_RE: /^image\/(jpeg|png|webp)$/,
    // A price with at most two decimals, and a count with no decimals
    PRICE_RE: /^\d+(\.\d{1,2})?$/,
    INTEGER_RE: /^\d+$/,
    // http, https or nothing at all: a bare domain is not a link we can follow
    URL_RE: /^https?:\/\/[^\s.]+\.[^\s]+$/i,

    /**
     * Whether a string looks like an email address.
     * Used by: public/js/pages/register.js:92 (Validation.isEmail()), public/js/views/team-form.js:67 (Validation.isEmail())
     */
    isEmail: (value) =>
      Validation.EMAIL_RE.test(String(value).trim().toLowerCase()),
    /**
     * Whether a trimmed string reaches the minimum length, two characters by default.
     * Used by: public/js/pages/register.js:91 (Validation.isLongEnough()), public/js/views/entry-form.js:109 (Validation.isLongEnough()), public/js/views/team-form.js:65 (Validation.isLongEnough()), public/js/views/team-form.js:66 (Validation.isLongEnough())
     */
    isLongEnough: (value, min = Validation.NAME_MIN) =>
      String(value).trim().length >= min,
    /**
     * Whether a password has eight characters, at least one letter and at least one digit.
     * Used by: public/js/pages/register.js:93 (Validation.isPassword())
     */
    isPassword: (value) => Validation.PASSWORD_RE.test(String(value)),
    /**
     * Whether a file type is one of the three image types the picker accepts.
     * Used by: public/js/core/picker.js:64 (Validation.isImageType())
     */
    isImageType: (type) => Validation.IMAGE_TYPE_RE.test(String(type)),
    /**
     * Whether a string is a price: digits with at most two decimals.
     * Used by: public/js/views/entry-form.js:110 (Validation.isPrice())
     */
    isPrice: (value) => Validation.PRICE_RE.test(String(value).trim()),
    /**
     * Whether a string is a whole number.
     * Used by: not called anywhere in this project
     */
    isInteger: (value) => Validation.INTEGER_RE.test(String(value).trim()),
    /**
     * Whether a string is an http or https URL with a dotted host.
     * Used by: public/js/views/entry-form.js:113 (Validation.isUrl())
     */
    isUrl: (value) => Validation.URL_RE.test(String(value).trim()),
  };

  Object.assign(DB, { Validation });
})();
