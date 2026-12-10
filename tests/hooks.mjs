// Module hooks that let Node run the widget source as it is written for the bundler

/**
 * Resolve relative imports without extension, like "./breakpoints", to their .js file
 *
 * @param  {String}   specifier      Imported path.
 * @param  {Object}   context        Resolve context.
 * @param  {Function} nextResolve    Default resolver.
 * @return {Promise}  Resolved module
 */
export async function resolve(specifier, context, nextResolve) {
    if (/^\.\.?\//.test(specifier) && !/\.\w+$/.test(specifier)) {
        return nextResolve(`${specifier}.js`, context);
    }

    return nextResolve(specifier, context);
}

/**
 * Load the .js files of the widget and its tests as ES modules
 *
 * The package has no module type, so Node would otherwise detect it and warn.
 *
 * @param  {String}   url      Module URL.
 * @param  {Object}   context  Load context.
 * @param  {Function} nextLoad Default loader.
 * @return {Promise}  Loaded module
 */
export async function load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".js") && !url.includes("/node_modules/")) {
        return nextLoad(url, { ...context, format: "module" });
    }

    return nextLoad(url, context);
}
