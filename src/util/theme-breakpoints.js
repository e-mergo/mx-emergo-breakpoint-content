import { getDefaultFontSize } from "./default-font-size";
import { ATLAS_BREAKPOINTS } from "./range-presets";

// Holds the read widths, as the theme does not change while the app runs
let themeBreakpoints;

/**
 * Return the width of a breakpoint custom property in pixels
 *
 * Accepts pixels, em and rem. Like in media queries, em and rem use the default text
 * size of the browser.
 *
 * @param  {String} value Value of the custom property, like "768px".
 * @return {Number} Width in pixels, or undefined when the value is not a width
 */
const parseBreakpoint = value => {
    const match = value.trim().match(/^(\d*\.?\d+)(px|r?em)$/);

    if (!match) {
        return undefined;
    }

    const width = parseFloat(match[1]);

    return "px" === match[2] ? width : width * getDefaultFontSize();
};

/**
 * Return the widths of the Atlas UI breakpoints of the theme in pixels
 *
 * Reads the `--screen-sm`, `--screen-md`, `--screen-lg` and `--screen-xl` CSS custom
 * properties that Atlas UI sets on the root element. A breakpoint that is missing or
 * not a width keeps its Atlas UI default, with a warning in the browser console. The
 * widths are read once.
 *
 * @since 1.0.0
 *
 * @return {Object} Widths of the breakpoints in pixels, by name, see {@link ATLAS_BREAKPOINTS}
 */
export function getThemeBreakpoints() {
    if (undefined === themeBreakpoints) {
        const computed = window.getComputedStyle(document.documentElement);

        themeBreakpoints = Object.fromEntries(
            Object.entries(ATLAS_BREAKPOINTS).map(([name, defaultWidth]) => {
                const property = `--screen-${name}`;
                const value = computed.getPropertyValue(property);
                const width = parseBreakpoint(value);

                if (undefined === width) {
                    console.warn(
                        `Breakpoint Content: the theme has no valid ${property} width${
                            value.trim() ? ` ("${value.trim()}")` : ""
                        }, so the Atlas UI default of ${defaultWidth}px is used.`
                    );
                }

                return [name, width ?? defaultWidth];
            })
        );
    }

    return themeBreakpoints;
}
