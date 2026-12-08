import { Fragment, isValidElement } from "react";

/**
 * Return whether a React node renders any content
 *
 * Widgets properties without widgets have no content. Empty values, empty lists and
 * fragments without children count as no content. Any other element counts as
 * content, as what it renders is not known before rendering.
 *
 * @since 1.0.0
 *
 * @param  {ReactNode} node React node, like the value of a widgets property.
 * @return {Boolean}   Whether the node has content
 */
export function hasContent(node) {
    if (null === node || undefined === node || "boolean" === typeof node || "" === node) {
        return false;
    }

    if (Array.isArray(node)) {
        return node.some(hasContent);
    }

    if (isValidElement(node) && Fragment === node.type) {
        return hasContent(node.props.children);
    }

    return true;
}
