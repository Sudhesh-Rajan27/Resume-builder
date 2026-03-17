/** @type {import('@lingui/conf').LinguiConfig} */
module.exports = {
  // Minimal config for the standalone builder (macros still need a config file)
  sourceLocale: "en",
  locales: ["en"],
  catalogs: [
    {
      path: "<rootDir>/src/locales/{locale}/messages",
      include: ["<rootDir>/src"],
    },
  ],
};


