import { useState } from "react";
import { getBreakpointsByKeys, getMatchingKeys } from "./breakpoints";

/**
 * Hook that keeps the matching breakpoint sets while widths reload
 *
 * Until the widths of all sets have been known, the matches are returned as they are,
 * so sets are shown as soon as their own widths are known. After that, while a width
 * is loading again, like after its object changed, the sets of the last complete
 * matches stay shown. This keeps their content mounted, instead of removing it until
 * the width is known again.
 *
 * @since 1.0.0
 *
 * @param  {Array} breakpoints Breakpoint sets with `key` and `isLoading`.
 * @param  {Array} matching    Matching breakpoint sets, or undefined when not known.
 * @return {Array} Matching breakpoint sets to show, or undefined when not known
 */
export function useKeptMatching(breakpoints, matching) {
    const isComplete = undefined !== matching && !breakpoints.some(breakpoint => breakpoint.isLoading);
    const keys = isComplete ? getMatchingKeys(matching) : undefined;
    const [keptKeys, setKeptKeys] = useState(keys);

    // Remember the last complete matches. Updating state during render re-renders before the browser paints.
    if (isComplete && keys !== keptKeys) {
        setKeptKeys(keys);
    }

    if (isComplete || undefined === keptKeys) {
        return matching;
    }

    return getBreakpointsByKeys(breakpoints, keptKeys);
}
