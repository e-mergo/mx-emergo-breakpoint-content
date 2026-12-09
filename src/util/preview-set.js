/**
 * Return the index of the breakpoint set that design mode shows
 *
 * @since 1.0.0
 *
 * @param  {Number} position Preview set position, starting at 1, or 0 for all sets.
 * @param  {Number} count    Number of breakpoint sets.
 * @return {Number} Index of the set, or undefined to show all sets
 */
export function getPreviewSetIndex(position, count) {
    return Number.isInteger(position) && position >= 1 && position <= count ? position - 1 : undefined;
}
