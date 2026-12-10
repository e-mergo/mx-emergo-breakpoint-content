/**
 * Default widths of the Atlas UI breakpoints in pixels
 *
 * The `$screen-sm`, `$screen-md`, `$screen-lg` and `$screen-xl` variables of Atlas UI,
 * which the theme also sets as the `--screen-sm` to `--screen-xl` CSS custom properties.
 *
 * @since 1.0.0
 *
 * @type {Object}
 */
export const ATLAS_BREAKPOINTS = { sm: 576, md: 768, lg: 992, xl: 1200 };

/**
 * Ranges of the presets for breakpoint sets
 *
 * Follows the device ranges of the Atlas UI helper classes like `hide-phone`, which
 * use the `$screen-md` (768px) and `$screen-lg` (992px) breakpoints, and the tiers
 * of the Atlas layout grid, which also use `$screen-sm` (576px) and `$screen-xl`
 * (1200px). The widths name the breakpoint, see {@link ATLAS_BREAKPOINTS}. The maximum
 * width is exclusive, like in custom ranges.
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
    phone: { caption: "Phone", maxWidth: "md" },
    tablet: { caption: "Tablet", minWidth: "md", maxWidth: "lg" },
    desktop: { caption: "Desktop", minWidth: "lg" },
    phoneTablet: { caption: "Phone and tablet", maxWidth: "lg" },
    tabletDesktop: { caption: "Tablet and desktop", minWidth: "md" },

    // Atlas layout grid tiers
    extraSmall: { caption: "Extra small", maxWidth: "sm" },
    small: { caption: "Small", minWidth: "sm", maxWidth: "md" },
    large: { caption: "Large", minWidth: "lg", maxWidth: "xl" },
    extraLarge: { caption: "Extra large", minWidth: "xl" },
    smallUp: { caption: "Small and up", minWidth: "sm" }
};

/**
 * Pixels per em at the default browser text size, used to convert the presets to em
 *
 * @since 1.0.0
 *
 * @type {Number}
 */
export const PIXELS_PER_EM = 16;

/**
 * Return the range of a preset in a unit
 *
 * In em, the pixel widths are divided by 16, so at the default text size the preset
 * matches the same widths as in pixels.
 *
 * @since 1.0.0
 *
 * @param  {Object} preset      Preset, see {@link rangePresets}.
 * @param  {String} unit        Either "px" or "em".
 * @param  {Object} breakpoints Widths of the breakpoints in pixels, by name. Defaults to {@link ATLAS_BREAKPOINTS}.
 * @return {Object} Range with `minWidth` and `maxWidth` in the unit
 */
export function getPresetRange(preset, unit, breakpoints = ATLAS_BREAKPOINTS) {
    const convert = name => {
        if (undefined === name) {
            return undefined;
        }

        const width = breakpoints[name];

        return "em" === unit ? width / PIXELS_PER_EM : width;
    };

    return { minWidth: convert(preset.minWidth), maxWidth: convert(preset.maxWidth) };
}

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
