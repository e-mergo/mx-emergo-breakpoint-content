import { useState } from "react";

/**
 * Hook that returns the keys of content that appeared with the last switch
 *
 * When the visible content changes, the keys that were not visible before are returned,
 * until the next change. The first visible content, like on page load, does not count
 * as appearing, so it is not animated.
 *
 * @since 1.0.0
 *
 * @param  {Boolean} isEnabled   Whether to track appearing content.
 * @param  {Array}   visibleKeys Keys of the visible content, empty while not known.
 * @return {Array}   Keys of the content that appeared with the last switch
 */
export function useEnteringKeys(isEnabled, visibleKeys) {
    const visibleKey = visibleKeys.join(",");
    const [state, setState] = useState({ visibleKey, visibleKeys, enteringKeys: [] });

    if (!isEnabled) {
        return [];
    }

    if (visibleKey !== state.visibleKey) {
        // Content that follows no visible content is the first content, which is not animated
        const enteringKeys = state.visibleKeys.length
            ? visibleKeys.filter(key => !state.visibleKeys.includes(key))
            : [];

        // Updating state during render re-renders before the browser paints
        setState({ visibleKey, visibleKeys, enteringKeys });

        return enteringKeys;
    }

    return state.enteringKeys;
}
