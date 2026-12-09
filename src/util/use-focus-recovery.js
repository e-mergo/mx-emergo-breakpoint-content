import { useEffect, useLayoutEffect, useRef } from "react";

// Elements that can receive focus with the keyboard
const FOCUSABLE_SELECTOR = [
    "a[href]",
    "area[href]",
    "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "iframe",
    "summary",
    "[contenteditable]:not([contenteditable='false'])",
    "[tabindex]:not([tabindex='-1'])"
].join(",");

/**
 * Return whether an element is on the page and rendered
 *
 * Elements in hidden content, like in a wrapper with the hidden attribute, have no layout boxes.
 *
 * @param  {HTMLElement} element Element to check.
 * @return {Boolean}     Whether the element is rendered
 */
const isRendered = element => element.isConnected && element.getClientRects().length > 0;

/**
 * Hook that moves focus to the new content when the focused content is switched away
 *
 * When the element that had focus inside the widget is removed or hidden because other
 * content is shown, focus would fall back to the page, and keyboard users lose their place.
 * Focus then moves to the first focusable element in the shown content. When the shown
 * content has no focusable element, focus is left as it is.
 *
 * Focus that moved elsewhere meanwhile is left alone, so focus is only moved when it was
 * lost by the switch.
 *
 * @since 1.0.0
 *
 * @param  {HTMLElement} element    Widget element, or null while not mounted.
 * @param  {String}      contentKey Keys of the shown content, which change when the content switches.
 * @return {Void}
 */
export function useFocusRecovery(element, contentKey) {
    // Holds the last focused element inside the widget, while focus did not move elsewhere
    const focusedRef = useRef(null);

    useEffect(() => {
        if (!element) {
            return undefined;
        }

        const onFocusIn = event => {
            focusedRef.current = event.target;
        };

        const onFocusOut = event => {
            const target = event.target;

            // Focus moved to another element outside the widget
            if (event.relatedTarget && !element.contains(event.relatedTarget)) {
                focusedRef.current = null;
                return;
            }

            // Without a related target, focus moved to the page or the element was removed. A
            // content switch is handled during its commit, before this microtask runs, so any
            // focus that is still held was lost for another reason.
            if (!event.relatedTarget) {
                queueMicrotask(() => {
                    if (focusedRef.current === target) {
                        focusedRef.current = null;
                    }
                });
            }
        };

        element.addEventListener("focusin", onFocusIn);
        element.addEventListener("focusout", onFocusOut);

        return () => {
            element.removeEventListener("focusin", onFocusIn);
            element.removeEventListener("focusout", onFocusOut);
        };
    }, [element]);

    // Move focus before the browser paints, right after the content switched
    useLayoutEffect(() => {
        const focused = focusedRef.current;

        if (!element || !focused || isRendered(focused)) {
            return;
        }

        focusedRef.current = null;

        // Leave focus that is already on another element
        const active = document.activeElement;

        if (active && active !== document.body && active !== focused) {
            return;
        }

        const target = Array.from(element.querySelectorAll(FOCUSABLE_SELECTOR)).find(isRendered);

        if (target) {
            target.focus();
        }
    }, [element, contentKey]);
}
