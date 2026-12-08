import { useEffect, useRef } from "react";
import Big from "big.js";

/**
 * Return the value of the active set attribute for the matching sets
 *
 * - Enumeration attributes, which have a universe of keys, get the name of the first
 *   matching set, or no value when the name is not a key.
 * - Integer and Long attributes, which have a number formatter, get the position of the
 *   first matching set, or 0 for the fallback content.
 * - String attributes get the names of the matching sets, separated by commas.
 *
 * @param  {Object} attribute Active set attribute value.
 * @param  {Array}  matching  Matching breakpoint sets with `position` and `name`.
 * @return {Object} The `value` to set, and for enumerations the `name` that was looked up
 */
const getAttributeValue = (attribute, matching) => {
    const first = matching[0];

    if (Array.isArray(attribute.universe)) {
        const name = first?.name || undefined;

        return { value: attribute.universe.includes(name) ? name : undefined, name };
    }

    if ("number" === attribute.formatter?.type) {
        return { value: new Big(first ? first.position : 0) };
    }

    return { value: matching.map(breakpoint => breakpoint.name).join(",") };
};

/**
 * Return whether two attribute values are equal
 *
 * @param  {*}       a Attribute value, like a string or a Big number.
 * @param  {*}       b Attribute value, like a string or a Big number.
 * @return {Boolean} Whether the values are equal
 */
const isEqualValue = (a, b) => (a instanceof Big && b instanceof Big ? a.eq(b) : (a ?? "") === (b ?? ""));

/**
 * Hook that writes the matching breakpoint sets to an attribute
 *
 * The attribute is only written when its value differs, so the object is not changed
 * without need. Read-only and unavailable attributes are left as they are.
 *
 * @since 1.0.0
 *
 * @param  {Object} attribute Active set attribute value, or undefined when not set.
 * @param  {Array}  matching  Matching breakpoint sets with `position` and `name`, or undefined while not known.
 * @return {Void}
 */
export function useActiveAttribute(attribute, matching) {
    // Holds the last enumeration name that was reported, to warn only once per name
    const warnedNameRef = useRef(undefined);

    useEffect(() => {
        if (!attribute || undefined === matching || "available" !== attribute.status || attribute.readOnly) {
            return;
        }

        const { value, name } = getAttributeValue(attribute, matching);

        // Report names that are not a key of the enumeration
        if (undefined !== name && undefined === value && warnedNameRef.current !== name) {
            warnedNameRef.current = name;
            console.warn(
                `Breakpoint Content: "${name}" is not a key of the enumeration of the active set attribute, so the attribute is emptied.`
            );
        }

        if (!isEqualValue(attribute.value, value)) {
            attribute.setValue(value);
        }
    }, [attribute, matching]);
}
