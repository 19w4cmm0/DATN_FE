// src/workers/.eslintrc.js
module.exports = {
  env: {
    worker: true,        // ← Cho phép dùng self, postMessage, importScripts
    browser: true,
    es2021: true,
  },
  globals: {
    self: "readonly",
    postMessage: "readonly",
    importScripts: "readonly",
  },
  rules: {
    "no-restricted-globals": "off",  // Tắt cảnh báo self
  },
};