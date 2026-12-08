import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { isWidthInRange } from "./breakpoints";

/**
 * Return the content width of an element
 *
 * Excludes the padding, like the width used by CSS container queries.
 *
 * @param  {HTMLElement} element Element to measure.
 * @return {Number}      Content width in pixels
 */
const getContentWidth = element => {
    const computed = window.getComputedStyle(element);

    return element.clientWidth - parseFloat(computed.paddingLeft) - parseFloat(computed.paddingRight);
};

/**
 * Hook that returns whether the content width of an element is in each of a list of ranges
 *
 * The returned ref callback must be set on the element to measure. The element is
 * observed for resizes, but the component only re-renders when a range starts or
 * stops matching, not on every resize. The matches are undefined until the element
 * is mounted, which is measured before the browser paints.
 *
 * @since 1.0.0
 *
 * @param  {Boolean} isEnabled Whether to measure the element.
 * @param  {Array}   ranges    Ranges with `minWidth` and `maxWidth` in pixels.
 * @return {Array}   Ref callback for the measured element and whether each range matches
 */
export function useElementMatches(isEnabled, ranges) {
    const [element, setElement] = useState(null);
    const observedElement = isEnabled ? element : null;

    // Compare the ranges by value, so a new array with the same ranges keeps the snapshot function
    const rangesKey = JSON.stringify(ranges.map(range => [range.minWidth ?? null, range.maxWidth ?? null]));

    const subscribe = useCallback(
        onChange => {
            if (!observedElement) {
                return () => {};
            }

            const observer = new ResizeObserver(onChange);

            observer.observe(observedElement);

            return () => observer.disconnect();
        },
        [observedElement]
    );

    // Snapshots must be equal while nothing changed, so return a string instead of a new array
    const getSnapshot = useCallback(() => {
        if (!observedElement) {
            return null;
        }

        const width = getContentWidth(observedElement);

        return JSON.parse(rangesKey)
            .map(([minWidth, maxWidth]) =>
                isWidthInRange(width, minWidth ?? undefined, maxWidth ?? undefined) ? "1" : "0"
            )
            .join("");
    }, [observedElement, rangesKey]);

    const snapshot = useSyncExternalStore(subscribe, getSnapshot);

    const matches = useMemo(
        () => (null === snapshot ? undefined : snapshot.split("").map(match => "1" === match)),
        [snapshot]
    );

    return [setElement, matches];
}
