import { getPresetRange, getRangePreset } from "./range-presets";

/**
 * Return whether a width lies between the breakpoints of a set
 *
 * The minimum width is inclusive and the maximum width is exclusive, so adjacent
 * sets like 0-768 and 768-992 never match the same width. A missing bound means
 * the range is open on that side.
 *
 * @since 1.0.0
 *
 * @param  {Number}  width    Measured width in pixels.
 * @param  {Number}  minWidth Minimum width in pixels, or undefined for no minimum.
 * @param  {Number}  maxWidth Maximum width in pixels, or undefined for no maximum.
 * @return {Boolean} Whether the width is in range
 */
export function isWidthInRange(width, minWidth, maxWidth) {
    return (undefined === minWidth || width >= minWidth) && (undefined === maxWidth || width < maxWidth);
}

/**
 * Return the ranges to match, with the tolerance variants of each range
 *
 * Without tolerance, the ranges are returned as they are. With tolerance, the list holds
 * three variants of the ranges, in this order: the ranges themselves, the ranges widened
 * by the tolerance on both sides, and the ranges narrowed by the tolerance on both sides.
 * A shown set stays shown until the width leaves its widened range, and a set that is
 * not shown only appears once the width is in its narrowed range, see {@link getTolerantMatching}.
 *
 * A bounded range is narrowed by at most a quarter of its width, so it can still match.
 * A widened minimum of 0 or less is left out, as it matches every width.
 *
 * @since 1.0.0
 *
 * @param  {Array}  ranges    Ranges with `minWidth` and `maxWidth`.
 * @param  {Number} tolerance Tolerance in the unit of the widths, or 0 for none.
 * @return {Array}  Ranges with `minWidth` and `maxWidth`
 */
export function getToleranceRanges(ranges, tolerance) {
    if (!(0 < tolerance)) {
        return ranges;
    }

    const shift = (value, amount) => (undefined === value ? undefined : value + amount);

    const widened = ranges.map(({ minWidth, maxWidth }) => {
        const min = shift(minWidth, -tolerance);

        return { minWidth: undefined !== min && 0 >= min ? undefined : min, maxWidth: shift(maxWidth, tolerance) };
    });

    const narrowed = ranges.map(({ minWidth, maxWidth }) => {
        const isBounded = undefined !== minWidth && undefined !== maxWidth;
        const amount = isBounded ? Math.min(tolerance, Math.max(0, maxWidth - minWidth) / 4) : tolerance;

        return { minWidth: shift(minWidth, amount), maxWidth: shift(maxWidth, -amount) };
    });

    return [...ranges, ...widened, ...narrowed];
}

/**
 * Return the matching breakpoint sets, with tolerance
 *
 * Uses the matches of the ranges from {@link getToleranceRanges}. The shown sets are kept
 * while they are still the result when shown sets use their widened range and other sets
 * their narrowed range. So shown sets stay until the width is past their range by the
 * tolerance, and other sets only take over once the width is inside their range by the
 * tolerance. Otherwise, like after a large jump in width, the sets that match the ranges
 * themselves are returned, which never leaves a gap or overlap between adjacent sets.
 * Without shown sets yet, the ranges themselves are used, so the first content follows
 * the width exactly.
 *
 * @since 1.0.0
 *
 * @param  {Array}  breakpoints Breakpoint sets with `key`.
 * @param  {Array}  matches     Whether each range from {@link getToleranceRanges} matches.
 * @param  {String} matchMode   Either "all" or "first".
 * @param  {String} shownKeys   Keys of the shown sets, see {@link getMatchingKeys}, or undefined when none were shown yet.
 * @return {Array}  Matching breakpoint sets, or undefined when not yet known
 */
export function getTolerantMatching(breakpoints, matches, matchMode, shownKeys) {
    const count = breakpoints.length;
    const exactMatching = getMatchingBreakpoints(breakpoints, matches.slice(0, count), matchMode);

    // Without tolerance there is one range per set, and without shown sets there is nothing to keep
    if (matches.length === count || undefined === shownKeys) {
        return exactMatching;
    }

    const keyList = shownKeys ? shownKeys.split(",") : [];
    const tolerantMatching = getMatchingBreakpoints(
        breakpoints,
        breakpoints.map((breakpoint, index) =>
            keyList.includes(String(breakpoint.key)) ? matches[count + index] : matches[2 * count + index]
        ),
        matchMode
    );

    return shownKeys === getMatchingKeys(tolerantMatching) ? tolerantMatching : exactMatching;
}

/**
 * Return the media query that matches the viewport widths of a breakpoint set
 *
 * Uses the range syntax, so the maximum width is exclusive like in {@link isWidthInRange}.
 *
 * @since 1.0.0
 *
 * @param  {Number} minWidth Minimum width, or undefined for no minimum.
 * @param  {Number} maxWidth Maximum width, or undefined for no maximum.
 * @param  {String} unit     Either "px" or "em".
 * @return {String} Media query
 */
export function toMediaQuery(minWidth, maxWidth, unit) {
    const conditions = [];

    if (undefined !== minWidth) {
        conditions.push(`(width >= ${minWidth}${unit})`);
    }
    if (undefined !== maxWidth) {
        conditions.push(`(width < ${maxWidth}${unit})`);
    }

    return conditions.length ? conditions.join(" and ") : "all";
}

/**
 * Return the breakpoint sets that match
 *
 * Sets whose widths are still loading (`isLoading`) are skipped until they are known,
 * so the other sets can already be shown. Sets whose widths cannot be evaluated
 * (`isUnavailable`), like when they use an attribute without an object, never match,
 * instead of matching every width as an open range. The result is undefined when it cannot be
 * decided yet:
 * - in first matching mode, when a loading set comes before the first matching set,
 *   as the loading set could turn out to be the first match;
 * - when no set matches while some sets are loading, so the fallback content is not
 *   shown before a loading set turns out to match.
 *
 * @since 1.0.0
 *
 * @param  {Array}  breakpoints Breakpoint sets.
 * @param  {Array}  matches     Whether each breakpoint set matches, in the same order.
 * @param  {String} matchMode   Either "all" for every matching set or "first" for the first one.
 * @return {Array}  Matching breakpoint sets, or undefined when not yet known
 */
export function getMatchingBreakpoints(breakpoints, matches, matchMode) {
    const isFirstMode = "first" === matchMode;
    const matching = [];
    let hasLoading = false;

    for (let index = 0; index < breakpoints.length; index++) {
        const breakpoint = breakpoints[index];

        if (breakpoint.isLoading) {
            // No match was found before this set, so the first match is not yet known
            if (isFirstMode) {
                return undefined;
            }

            hasLoading = true;
        } else if (matches[index] && !breakpoint.isUnavailable) {
            matching.push(breakpoint);

            if (isFirstMode) {
                break;
            }
        }
    }

    return hasLoading && !matching.length ? undefined : matching;
}

/**
 * Return the keys of matching breakpoint sets as one string, for comparing
 *
 * @since 1.0.0
 *
 * @param  {Array}  matching Matching breakpoint sets with `key`, or undefined when not known.
 * @return {String} Keys separated by commas, or undefined when not known
 */
export function getMatchingKeys(matching) {
    return undefined === matching ? undefined : matching.map(breakpoint => breakpoint.key).join(",");
}

/**
 * Return the breakpoint sets of matching keys
 *
 * Returns the current sets, so changed names and classes apply right away.
 *
 * @since 1.0.0
 *
 * @param  {Array}  breakpoints Breakpoint sets with `key`.
 * @param  {String} keys        Keys separated by commas, see {@link getMatchingKeys}.
 * @return {Array}  Breakpoint sets with one of the keys
 */
export function getBreakpointsByKeys(breakpoints, keys) {
    const keyList = keys ? keys.split(",") : [];

    return breakpoints.filter(breakpoint => keyList.includes(String(breakpoint.key)));
}

/**
 * Return a readable description of the range of a breakpoint set
 *
 * Numbers are shown in the unit. Other values, like expressions that cannot be
 * evaluated in Studio Pro, are shown as they are.
 *
 * @since 1.0.0
 *
 * @param  {Number|String} minWidth Minimum width, or undefined for no minimum.
 * @param  {Number|String} maxWidth Maximum width, or undefined for no maximum.
 * @param  {String}        unit     Either "px" or "em".
 * @return {String} Range description
 */
export function formatRange(minWidth, maxWidth, unit) {
    // Round to prevent long decimals, like for presets in em
    const format = value => ("number" === typeof value ? `${Math.round(value * 1000) / 1000}${unit}` : value);
    const hasMin = undefined !== minWidth;
    const hasMax = undefined !== maxWidth;

    if (hasMin && hasMax) {
        return `${format(minWidth)} ≤ width < ${format(maxWidth)}`;
    }
    if (hasMin) {
        return `width ≥ ${format(minWidth)}`;
    }
    if (hasMax) {
        return `width < ${format(maxWidth)}`;
    }

    return "Any width";
}

/**
 * Return the design-time caption of a breakpoint set
 *
 * Combines the name and the range of the set. A string literal name is shown as
 * its text, other name expressions as they are. Studio Pro cannot read the theme, so
 * with theme preset widths, the range of a preset is marked as the Atlas UI default.
 *
 * @since 1.0.0
 *
 * @param  {Object} breakpoint   Breakpoint set property values from Studio Pro.
 * @param  {String} unit         Either "px" or "em".
 * @param  {String} presetWidths Either "atlas" or "theme".
 * @return {String} Caption
 */
export function getBreakpointCaption(breakpoint, unit, presetWidths) {
    const { minWidth, maxWidth } = getDesignTimeRange(breakpoint, unit);
    const preset = getRangePreset(breakpoint.range);
    const range = formatRange(minWidth, maxWidth, unit);
    const note = preset && "theme" === presetWidths ? " (Atlas default)" : "";

    // Label the set with its name, or else with its preset
    const label = parseNameExpression(breakpoint.name)?.text ?? preset?.caption;

    return undefined === label ? `${range}${note}` : `${label}: ${range}${note}`;
}

/**
 * Return the design-time range of a breakpoint set
 *
 * Uses the widths of the preset, or else the parsed width expressions.
 *
 * @since 1.0.0
 *
 * @param  {Object} breakpoint Breakpoint set property values from Studio Pro.
 * @param  {String} unit       Either "px" or "em".
 * @return {Object} Range with `minWidth` and `maxWidth` in the unit, see {@link parseWidthExpression}
 */
export function getDesignTimeRange(breakpoint, unit) {
    const preset = getRangePreset(breakpoint.range);

    return preset
        ? getPresetRange(preset, unit)
        : { minWidth: parseWidthExpression(breakpoint.minWidth), maxWidth: parseWidthExpression(breakpoint.maxWidth) };
}

/**
 * Return the design-time value of a name expression
 *
 * Expressions cannot be evaluated in Studio Pro. String literals are returned as
 * their text, other expressions as they are.
 *
 * @since 1.0.0
 *
 * @param  {String} expression Expression text, or empty when not set.
 * @return {Object} Name `text` and whether it `isLiteral`, or undefined when not set
 */
export function parseNameExpression(expression) {
    const text = (expression || "").trim();

    if (!text) {
        return undefined;
    }

    // Unquote string literals, where a quote is escaped by doubling it
    const literal = text.match(/^'((?:[^']|'')*)'$/);

    return literal ? { text: literal[1].replace(/''/g, "'"), isLiteral: true } : { text, isLiteral: false };
}

/**
 * Return the design-time value of a width expression
 *
 * Expressions cannot be evaluated in Studio Pro. Number literals, like 768 or 37.5,
 * are returned as numbers, other expressions as their text.
 *
 * @since 1.0.0
 *
 * @param  {String}        expression Expression text, or empty when not set.
 * @return {Number|String} Width, expression text, or undefined when not set
 */
export function parseWidthExpression(expression) {
    const text = (expression || "").trim();

    if (!text) {
        return undefined;
    }

    return /^-?\d+(\.\d+)?$/.test(text) ? parseFloat(text) : text;
}
