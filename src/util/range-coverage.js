import { formatRange, getDesignTimeRange } from "./breakpoints";

/**
 * Return the interval of a design-time range
 *
 * Widths are never negative, so a range without minimum starts at 0. A range
 * without maximum ends at infinity.
 *
 * @since 1.0.0
 *
 * @param  {Object} range Range with `minWidth` and `maxWidth`, see {@link getDesignTimeRange}.
 * @return {Array}  Start and end of the interval, or undefined when a width is a dynamic expression
 */
export function toInterval({ minWidth, maxWidth }) {
    const isKnown = value => undefined === value || "number" === typeof value;

    if (!isKnown(minWidth) || !isKnown(maxWidth)) {
        return undefined;
    }

    return [Math.max(0, minWidth ?? 0), maxWidth ?? Infinity];
}

/**
 * Return the parts of an interval that are not covered by other intervals
 *
 * @since 1.0.0
 *
 * @param  {Array} interval  Start and end of the interval to check.
 * @param  {Array} intervals Start and end of each covering interval.
 * @return {Array} Start and end of each uncovered part, from low to high
 */
export function getUncoveredParts([start, end], intervals) {
    const gaps = [];
    let position = start;

    // Walk the intervals from low to high, skipping over the covered widths
    [...intervals]
        .sort((a, b) => a[0] - b[0])
        .forEach(([intervalStart, intervalEnd]) => {
            if (intervalStart > position && position < end) {
                gaps.push([position, Math.min(intervalStart, end)]);
            }

            position = Math.max(position, intervalEnd);
        });

    if (position < end) {
        gaps.push([position, end]);
    }

    return gaps;
}

/**
 * Return the widths at which no breakpoint set matches
 *
 * @since 1.0.0
 *
 * @param  {Array} breakpoints Breakpoint set property values from Studio Pro.
 * @return {Array} Start and end of each uncovered interval, or undefined when a set has dynamic widths
 */
export function getFallbackIntervals(breakpoints) {
    const intervals = breakpoints.map(breakpoint => toInterval(getDesignTimeRange(breakpoint)));

    if (intervals.some(interval => undefined === interval)) {
        return undefined;
    }

    return getUncoveredParts([0, Infinity], intervals);
}

/**
 * Return the design-time caption of the fallback content
 *
 * Lists the widths at which the fallback content is shown, when they are known.
 *
 * @since 1.0.0
 *
 * @param  {Array}  breakpoints Breakpoint set property values from Studio Pro.
 * @return {String} Caption
 */
export function getFallbackCaption(breakpoints) {
    const intervals = getFallbackIntervals(breakpoints);

    if (undefined === intervals) {
        return "Fallback content";
    }

    return intervals.length
        ? `Fallback content: ${intervals.map(formatInterval).join(", ")}`
        : "Fallback content: never shown";
}

/**
 * Return a readable description of an interval
 *
 * @since 1.0.0
 *
 * @param  {Array}  interval Start and end of the interval.
 * @return {String} Interval description
 */
export function formatInterval([start, end]) {
    return formatRange(0 === start ? undefined : start, Infinity === end ? undefined : end);
}
