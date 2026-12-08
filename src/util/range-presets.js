/**
 * Ranges of the presets for breakpoint sets
 *
 * Follows the device ranges of the Atlas UI helper classes like `hide-phone`, which
 * use the `$screen-md` (768px) and `$screen-lg` (992px) breakpoints, and the tiers
 * of the Atlas layout grid, which also use `$screen-sm` (576px) and `$screen-xl`
 * (1200px). The maximum width is exclusive, like in custom ranges.
 *
 * Grid tiers that equal a device range are not repeated: medium is Tablet, medium and
 * up is Tablet and desktop, and large and up is Desktop.
 *
 * @since 1.0.0
 *
 * @type {Object}
 */
export const rangePresets = {
    // Atlas UI devices
    phone: { caption: "Phone", maxWidth: 768 },
    tablet: { caption: "Tablet", minWidth: 768, maxWidth: 992 },
    desktop: { caption: "Desktop", minWidth: 992 },
    phoneTablet: { caption: "Phone and tablet", maxWidth: 992 },
    tabletDesktop: { caption: "Tablet and desktop", minWidth: 768 },

    // Atlas layout grid tiers
    extraSmall: { caption: "Extra small", maxWidth: 576 },
    small: { caption: "Small", minWidth: 576, maxWidth: 768 },
    large: { caption: "Large", minWidth: 992, maxWidth: 1200 },
    extraLarge: { caption: "Extra large", minWidth: 1200 },
    smallUp: { caption: "Small and up", minWidth: 576 }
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
