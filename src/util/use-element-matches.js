import { useCallback, useLayoutEffect, useMemo, useState, useSyncExternalStore } from "react";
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

    return element.clientWidth - (parseFloat(computed.paddingLeft) || 0) - (parseFloat(computed.paddingRight) || 0);
};

// Names of the CSS custom properties that hold the measured width
const WIDTH_PROPERTY = "--widget-breakpoint-content-width";
const WIDTH_VALUE_PROPERTY = "--widget-breakpoint-content-width-value";

/**
 * Return the element to measure
 *
 * Without parent measuring, the widget element itself is measured. Otherwise the closest
 * ancestor that matches the selector is measured, or the direct parent without selector.
 * When the selector is invalid or matches no ancestor, the direct parent is measured.
 *
 * @param  {HTMLElement} element         Widget element.
 * @param  {Boolean}     isParent        Whether to measure an ancestor of the element.
 * @param  {String}      parentSelector  CSS selector of the ancestor, or empty for the direct parent.
 * @return {HTMLElement} Element to measure, or null when there is none
 */
const getMeasuredElement = (element, isParent, parentSelector) => {
    if (!isParent) {
        return element;
    }

    const parent = element.parentElement;

    if (!parent || !parentSelector) {
        return parent;
    }

    try {
        const ancestor = parent.closest(parentSelector);

        if (ancestor) {
            return ancestor;
        }

        console.warn(
            `Breakpoint Content: no parent element matches "${parentSelector}", the direct parent is measured.`
        );
    } catch {
        console.warn(`Breakpoint Content: "${parentSelector}" is not a valid selector, the direct parent is measured.`);
    }

    return parent;
};

/**
 * Hook that returns whether the content width of an element is in each of a list of ranges
 *
 * The returned ref callback must be set on the widget element. That element, or one of
 * its ancestors, is observed for resizes, but the component only re-renders when a range starts or
 * stops matching, not on every resize. The matches are undefined until the element
 * is mounted, which is measured before the browser paints.
 *
 * When the width is exposed, the measured width is set on the widget element as CSS custom
 * properties, in whole pixels. They are set directly on the element, so they do not
 * re-render the component either.
 *
 * @since 1.0.0
 *
 * @param  {Boolean} isEnabled      Whether to measure the element.
 * @param  {Array}   ranges         Ranges with `minWidth` and `maxWidth` in pixels.
 * @param  {Boolean} isParent       Whether to measure an ancestor instead of the element itself.
 * @param  {String}  parentSelector CSS selector of the ancestor, or empty for the direct parent.
 * @param  {Boolean} isWidthExposed Whether to set the measured width as CSS custom properties.
 * @return {Array}   Ref callback for the widget element and whether each range matches
 */
export function useElementMatches(isEnabled, ranges, isParent, parentSelector, isWidthExposed) {
    const [element, setElement] = useState(null);
    const observedElement = useMemo(
        () => (isEnabled && element ? getMeasuredElement(element, isParent, parentSelector) : null),
        [isEnabled, element, isParent, parentSelector]
    );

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

    // Set the width before the browser paints, and again on each resize that changes it
    useLayoutEffect(() => {
        if (!isWidthExposed || !observedElement || !element) {
            return undefined;
        }

        let lastWidth;
        const update = () => {
            const width = Math.round(getContentWidth(observedElement));

            if (width !== lastWidth) {
                lastWidth = width;
                element.style.setProperty(WIDTH_PROPERTY, `${width}px`);
                element.style.setProperty(WIDTH_VALUE_PROPERTY, String(width));
            }
        };

        update();

        const observer = new ResizeObserver(update);

        observer.observe(observedElement);

        return () => {
            observer.disconnect();
            element.style.removeProperty(WIDTH_PROPERTY);
            element.style.removeProperty(WIDTH_VALUE_PROPERTY);
        };
    }, [isWidthExposed, observedElement, element]);

    return [setElement, matches];
}
