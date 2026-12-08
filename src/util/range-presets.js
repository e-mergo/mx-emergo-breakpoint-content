/**
 * Ranges of the presets for breakpoint sets
 *
 * Follows the device ranges of the Atlas UI helper classes like `hide-phone`, which
 * use the `$screen-md` (768px) and `$screen-lg` (992px) breakpoints. The maximum
 * width is exclusive, like in custom ranges.
 *
 * @since 1.0.0
 *
 * @type {Object}
 */
export const rangePresets = {
    phone: { caption: "Phone", maxWidth: 768 },
    tablet: { caption: "Tablet", minWidth: 768, maxWidth: 992 },
    desktop: { caption: "Desktop", minWidth: 992 },
    phoneTablet: { caption: "Phone and tablet", maxWidth: 992 },
    tabletDesktop: { caption: "Tablet and desktop", minWidth: 768 }
};

/**
 * Return the preset of a breakpoint set
 *
 * @since 1.0.0
 *
 * @param  {String} range Range property value.
 * @return {Object} Preset with `caption`, `minWidth` and `maxWidth`, or undefined for a custom range
 */
export function getRangePreset(range) {
    return rangePresets[range];
}
