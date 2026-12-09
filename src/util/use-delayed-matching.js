import { useEffect, useState } from "react";

/**
 * Return the keys of breakpoint sets as one string, for comparing
 *
 * @param  {Array}  matching Matching breakpoint sets, or undefined when not known.
 * @return {String} Keys separated by commas, or undefined when not known
 */
const toKeys = matching => (undefined === matching ? undefined : matching.map(breakpoint => breakpoint.key).join(","));

/**
 * Hook that delays switching to other matching breakpoint sets
 *
 * The matching sets only switch once they stayed the same for the delay, so content
 * does not switch back and forth while the width changes, like while resizing the window.
 * The first known matching sets are returned right away, so the widget does not wait
 * on page load. When the matches change back before the delay ends, nothing switches.
 *
 * @since 1.0.0
 *
 * @param  {Array}  breakpoints Breakpoint sets with `key` and `isLoading`.
 * @param  {Array}  matching    Matching breakpoint sets, or undefined when not known.
 * @param  {Number} delay       Delay in milliseconds, or 0 to switch right away.
 * @return {Array}  Matching breakpoint sets to show, or undefined when not known
 */
export function useDelayedMatching(breakpoints, matching, delay) {
    const keys = toKeys(matching);
    const isDelayed = delay > 0 && undefined !== keys;
    const [shownKeys, setShownKeys] = useState(keys);

    // Follow the matches right away without a delay, and on the first known matches. Updating
    // state during render re-renders before the browser paints.
    if (keys !== shownKeys && (!isDelayed || undefined === shownKeys)) {
        setShownKeys(keys);
    }

    // Switch once the matches stayed the same for the delay
    useEffect(() => {
        if (!isDelayed || keys === shownKeys) {
            return undefined;
        }

        const timeout = setTimeout(() => setShownKeys(keys), delay);

        return () => clearTimeout(timeout);
    }, [isDelayed, keys, shownKeys, delay]);

    if (!isDelayed || undefined === shownKeys) {
        return matching;
    }

    // Return the current sets, so changed names and classes apply right away
    const shownKeyList = shownKeys ? shownKeys.split(",") : [];

    return breakpoints.filter(breakpoint => !breakpoint.isLoading && shownKeyList.includes(String(breakpoint.key)));
}
