import { useState } from "react";

/**
 * Hook that returns the keys of the content to keep on the page
 *
 * When enabled, content stays on the page once it has been shown, so the keys of
 * every set that has been visible are returned. When disabled, only the keys of the
 * visible content are returned.
 *
 * @since 1.0.0
 *
 * @param  {Boolean} isEnabled   Whether to keep content once it has been shown.
 * @param  {Array}   visibleKeys Keys of the visible content.
 * @return {Array}   Keys of the content to keep on the page
 */
export function useShownKeys(isEnabled, visibleKeys) {
    const [shownKeys, setShownKeys] = useState([]);

    if (!isEnabled) {
        return visibleKeys;
    }

    // Remember newly shown content. Updating state during render re-renders before the browser paints.
    const newKeys = visibleKeys.filter(key => !shownKeys.includes(key));

    if (newKeys.length) {
        setShownKeys([...shownKeys, ...newKeys]);
    }

    return [...shownKeys, ...newKeys];
}
