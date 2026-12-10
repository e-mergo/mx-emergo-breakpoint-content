import { useState } from "react";
import { getMatchingKeys, getTolerantMatching } from "./breakpoints";

/**
 * Hook that returns the matching breakpoint sets, with tolerance at the breakpoints
 *
 * With tolerance, shown sets stay shown until the width is past their range by the
 * tolerance, and other sets only take over once the width is inside their range by the
 * tolerance. Content then does not switch back and forth when the width changes by
 * less than the tolerance around a breakpoint, see {@link getTolerantMatching}.
 *
 * The shown sets are remembered from the previous result. A changed result re-renders
 * once with the new shown sets, which gives the same result again.
 *
 * @since 1.0.0
 *
 * @param  {Array}  breakpoints Breakpoint sets.
 * @param  {Array}  matches     Whether each range from {@link getToleranceRanges} matches, or undefined while not known.
 * @param  {String} matchMode   Either "all" or "first".
 * @return {Array}  Matching breakpoint sets, or undefined when not yet known
 */
export function useTolerantMatching(breakpoints, matches, matchMode) {
    const [shownKeys, setShownKeys] = useState(undefined);

    if (undefined === matches) {
        return undefined;
    }

    const matching = getTolerantMatching(breakpoints, matches, matchMode, shownKeys);
    const keys = getMatchingKeys(matching);

    // Remember the shown sets. Updating state during render re-renders before the browser paints.
    if (undefined !== keys && keys !== shownKeys) {
        setShownKeys(keys);
    }

    return matching;
}
