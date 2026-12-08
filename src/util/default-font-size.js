import { PIXELS_PER_EM } from "./range-presets";

// Holds the measured size, which only changes when the user changes the browser settings
let defaultFontSize;

/**
 * Return the default text size of the browser in pixels
 *
 * Media queries resolve em against this size, not against the font size of the page,
 * so container widths in em are converted with the same size. It follows the text size
 * that the user set in the browser.
 *
 * @since 1.0.0
 *
 * @return {Number} Default font size in pixels
 */
export function getDefaultFontSize() {
    if (undefined === defaultFontSize) {
        // The medium keyword is the default text size of the browser, regardless of page styles
        const element = document.createElement("div");

        element.style.cssText = "position:absolute;visibility:hidden;font-size:medium;";
        document.body.appendChild(element);
        defaultFontSize = parseFloat(window.getComputedStyle(element).fontSize) || PIXELS_PER_EM;
        element.remove();
    }

    return defaultFontSize;
}
