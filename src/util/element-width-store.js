/**
 * Return the content width of an element
 *
 * Excludes the padding, like the width used by CSS container queries. Reads the layout,
 * so it is only used for the first width, before the resize observer reports it.
 *
 * @param  {HTMLElement} element Element to measure.
 * @return {Number}      Content width in pixels
 */
const getContentWidth = element => {
    const computed = window.getComputedStyle(element);

    return element.clientWidth - (parseFloat(computed.paddingLeft) || 0) - (parseFloat(computed.paddingRight) || 0);
};

/**
 * Return a store that holds the content width of an element
 *
 * The width is read from the layout once, and after that taken from a resize observer,
 * so reading it does not force the browser to calculate the layout again. Listeners
 * share one resize observer, which only observes the element while there are listeners.
 *
 * @since 1.0.0
 *
 * @param  {HTMLElement} element Element to measure.
 * @return {Object}      Store with `getWidth()`, which returns the content width in pixels, and
 *                       `subscribe(listener)`, which calls the listener when the width changes
 *                       and returns a function to unsubscribe
 */
export function createElementWidthStore(element) {
    const listeners = new Set();
    let width;
    let observer;

    return {
        getWidth() {
            if (undefined === width) {
                width = getContentWidth(element);
            }

            return width;
        },
        subscribe(listener) {
            listeners.add(listener);

            if (!observer) {
                observer = new ResizeObserver(entries => {
                    // The content rect excludes the padding, like getContentWidth
                    width = entries[entries.length - 1].contentRect.width;
                    listeners.forEach(callback => callback());
                });
                observer.observe(element);
            }

            return () => {
                listeners.delete(listener);

                // Without observer the width is no longer followed, so read it again when needed
                if (!listeners.size && observer) {
                    observer.disconnect();
                    observer = undefined;
                    width = undefined;
                }
            };
        }
    };
}
