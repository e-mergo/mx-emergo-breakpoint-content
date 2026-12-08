import { useEffect, useRef } from "react";
import Big from "big.js";

/**
 * Hook that runs an action when the matching breakpoint sets change
 *
 * The action also runs once for the first matching sets. When the action cannot be
 * executed at the moment of the change, like while its data is loading, it runs as
 * soon as it can, for the latest matching sets only.
 *
 * @since 1.0.0
 *
 * @param  {Object} action   On change action value, or undefined when not set.
 * @param  {Array}  matching Matching breakpoint sets with `key`, `position` and `name`, or undefined while not known.
 * @return {Void}
 */
export function useChangeAction(action, matching) {
    // Holds the matching sets that the action last ran for
    const lastKeyRef = useRef(undefined);

    const key = undefined === matching ? undefined : matching.map(breakpoint => breakpoint.key).join(",");
    const canExecute = !!action?.canExecute && !action.isExecuting;

    useEffect(() => {
        if (undefined === key || key === lastKeyRef.current || !canExecute) {
            return;
        }

        lastKeyRef.current = key;

        // Describe the first matching set, or the fallback content when no set matches
        action.execute({
            position: new Big(matching.length ? matching[0].position : 0),
            name: matching.length ? matching[0].name : "",
            names: matching.map(breakpoint => breakpoint.name).join(",")
        });
    }, [key, canExecute, action, matching]);
}
