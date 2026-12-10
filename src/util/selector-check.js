// Closing character of each bracket that a selector can contain
const BRACKETS = { "(": ")", "[": "]" };

/**
 * Return whether the brackets and quotes of a selector are balanced
 *
 * Skips escaped characters and the content of quoted strings, like in `[title="a)b"]`.
 *
 * @param  {String}  selector CSS selector.
 * @return {Boolean} Whether all brackets and quotes are closed
 */
const isBalanced = selector => {
    const expected = [];
    let quote;

    for (let index = 0; index < selector.length; index++) {
        const char = selector[index];

        if ("\\" === char) {
            index++;
        } else if (quote) {
            if (char === quote) {
                quote = undefined;
            }
        } else if ('"' === char || "'" === char) {
            quote = char;
        } else if (BRACKETS[char]) {
            expected.push(BRACKETS[char]);
        } else if (")" === char || "]" === char) {
            if (char !== expected.pop()) {
                return false;
            }
        }
    }

    return !quote && !expected.length;
};

/**
 * Return the problem of a fixed CSS selector, as found without a page
 *
 * Studio Pro has no page to test the selector against, so this only finds mistakes in the
 * text itself: an empty selector, unclosed brackets or quotes, a combinator or comma
 * without a selector next to it, and a bare name with a hyphen, like `mx-layoutgrid-col`,
 * which is most likely a class name without its dot.
 *
 * @since 1.0.0
 *
 * @param  {String} selector CSS selector.
 * @return {String} Problem message, or undefined when no problem is found
 */
export function getSelectorProblem(selector) {
    const text = selector.trim();

    if (!text) {
        return "The parent selector is empty, so the direct parent is measured. Clear the property instead.";
    }

    if (!isBalanced(text)) {
        return `The parent selector '${text}' has an unclosed bracket or quote, so it is not valid and the direct parent is measured.`;
    }

    // A comma separates selectors, and a combinator joins two, so neither can stand alone
    const parts = text.split(",").map(part => part.trim());

    if (parts.some(part => !part || /^[>+~]|[>+~]$/.test(part))) {
        return `The parent selector '${text}' has a comma or combinator (>, + or ~) without a selector next to it, so it is not valid and the direct parent is measured.`;
    }

    const bareName = parts.find(part => /^[a-z]\w*(-\w+)+$/i.test(part));

    if (bareName) {
        return `The parent selector '${text}' selects elements by the tag name '${bareName}'. To select a class, start it with a dot, like '.${bareName}'.`;
    }

    return undefined;
}
