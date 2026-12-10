import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getThemeBreakpoints } from "../src/util/theme-breakpoints";

// Values of the custom properties on the root element, and the default text size of the browser
const rootValues = { "--screen-sm": " 36em", "--screen-md": "800px", "--screen-lg": "wide", "--screen-xl": "75rem" };
const DEFAULT_FONT_SIZE = "20px";

// A minimal page, as the module reads the root styles and measures the default text size
globalThis.document = {
    documentElement: { isRoot: true },
    body: { appendChild() {} },
    createElement: () => ({ style: {}, remove() {} })
};
globalThis.window = {
    getComputedStyle: element =>
        element.isRoot ? { getPropertyValue: property => rootValues[property] ?? "" } : { fontSize: DEFAULT_FONT_SIZE }
};

describe("getThemeBreakpoints", () => {
    it("reads the theme widths, with the Atlas UI default for invalid ones", t => {
        const warn = t.mock.method(console, "warn", () => {});

        // Em and rem use the default text size of the browser
        assert.deepEqual(getThemeBreakpoints(), { sm: 720, md: 800, lg: 992, xl: 1500 });
        assert.equal(warn.mock.callCount(), 1);
        assert.match(warn.mock.calls[0].arguments[0], /--screen-lg width \("wide"\)/);
    });

    it("reads the widths only once", () => {
        rootValues["--screen-md"] = "900px";

        assert.equal(getThemeBreakpoints().md, 800);
    });
});
