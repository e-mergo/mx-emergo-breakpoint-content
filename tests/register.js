// Registers the module hooks for the tests, see hooks.mjs. CommonJS, so it loads before the hooks.
const { register } = require("node:module");
const { pathToFileURL } = require("node:url");

register("./hooks.mjs", pathToFileURL(__filename));
