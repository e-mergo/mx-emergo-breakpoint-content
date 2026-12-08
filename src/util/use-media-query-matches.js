import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * Hook that returns whether each of a list of media queries matches
 *
 * The component only re-renders when a query starts or stops matching, not on
 * every resize of the browser window.
 *
 * @since 1.0.0
 *
 * @param  {Array} queries Media query strings.
 * @return {Array} Whether each media query matches
 */
export function useMediaQueryMatches(queries) {
    // Compare the queries by value, so a new array with the same queries keeps the subscriptions
    const queriesKey = JSON.stringify(queries);
    const mediaQueryLists = useMemo(() => JSON.parse(queriesKey).map(query => window.matchMedia(query)), [queriesKey]);

    const subscribe = useCallback(
        onChange => {
            mediaQueryLists.forEach(list => list.addEventListener("change", onChange));

            return () => mediaQueryLists.forEach(list => list.removeEventListener("change", onChange));
        },
        [mediaQueryLists]
    );

    // Snapshots must be equal while nothing changed, so return a string instead of a new array
    const getSnapshot = useCallback(
        () => mediaQueryLists.map(list => (list.matches ? "1" : "0")).join(""),
        [mediaQueryLists]
    );

    const snapshot = useSyncExternalStore(subscribe, getSnapshot);

    return useMemo(() => snapshot.split("").map(match => "1" === match), [snapshot]);
}
