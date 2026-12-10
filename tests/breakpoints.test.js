import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    formatRange,
    getBreakpointCaption,
    getBreakpointsByKeys,
    getMatchingBreakpoints,
    getMatchingKeys,
    getToleranceRanges,
    getTolerantMatching,
    isWidthInRange,
    parseNameExpression,
    parseWidthExpression,
    toMediaQuery
} from "../src/util/breakpoints";

/**
 * Return breakpoint sets with keys for a list of ranges
 *
 * @param  {Array} ranges Ranges with `minWidth`, `maxWidth` and other set values.
 * @return {Array} Breakpoint sets
 */
const toSets = ranges => ranges.map((range, index) => ({ key: index, position: index + 1, ...range }));

/**
 * Return the keys of the shown sets for each width, resizing from width to width
 *
 * Like the widget, the shown sets of each result are used for the next one, and a changed
 * result is calculated again with the new shown sets, which must give the same result.
 *
 * @param  {Array}  ranges    Ranges of the sets.
 * @param  {Number} tolerance Tolerance in pixels.
 * @param  {String} matchMode Either "all" or "first".
 * @param  {Array}  widths    Widths to resize to, in order.
 * @return {Array}  Keys of the shown sets per width, or "fallback" when none
 */
const resize = (ranges, tolerance, matchMode, widths) => {
    const sets = toSets(ranges);
    const toleranceRanges = getToleranceRanges(ranges, tolerance);
    let shownKeys;

    return widths.map(width => {
        const matches = toleranceRanges.map(range => isWidthInRange(width, range.minWidth, range.maxWidth));
        const keys = getMatchingKeys(getTolerantMatching(sets, matches, matchMode, shownKeys));

        // The next render must keep the result
        assert.equal(getMatchingKeys(getTolerantMatching(sets, matches, matchMode, keys)), keys, `stable at ${width}`);
        shownKeys = keys;

        return "" === keys ? "fallback" : keys;
    });
};

// Adjacent sets like the Atlas UI devices
const PHONE_TABLET_DESKTOP = [{ maxWidth: 768 }, { minWidth: 768, maxWidth: 992 }, { minWidth: 992 }];

describe("isWidthInRange", () => {
    it("includes the minimum and excludes the maximum", () => {
        assert.equal(isWidthInRange(768, 768, 992), true);
        assert.equal(isWidthInRange(992, 768, 992), false);
        assert.equal(isWidthInRange(767.5, 768, 992), false);
    });

    it("treats a missing bound as open", () => {
        assert.equal(isWidthInRange(0, undefined, 768), true);
        assert.equal(isWidthInRange(5000, 992, undefined), true);
        assert.equal(isWidthInRange(123, undefined, undefined), true);
    });
});

describe("toMediaQuery", () => {
    it("uses the range syntax in the unit", () => {
        assert.equal(toMediaQuery(768, 992, "px"), "(width >= 768px) and (width < 992px)");
        assert.equal(toMediaQuery(undefined, 48, "em"), "(width < 48em)");
        assert.equal(toMediaQuery(62, undefined, "em"), "(width >= 62em)");
    });

    it("matches all widths without bounds", () => {
        assert.equal(toMediaQuery(undefined, undefined, "px"), "all");
    });
});

describe("getMatchingBreakpoints", () => {
    const sets = toSets([{}, {}, {}]);

    it("returns all matching sets, or only the first one", () => {
        assert.equal(getMatchingKeys(getMatchingBreakpoints(sets, [true, false, true], "all")), "0,2");
        assert.equal(getMatchingKeys(getMatchingBreakpoints(sets, [false, true, true], "first")), "1");
        assert.equal(getMatchingKeys(getMatchingBreakpoints(sets, [false, false, false], "all")), "");
    });

    it("never matches an unavailable set", () => {
        const withUnavailable = toSets([{ isUnavailable: true }, {}]);

        assert.equal(getMatchingKeys(getMatchingBreakpoints(withUnavailable, [true, true], "first")), "1");
    });

    it("waits for a loading set before the first match in first matching mode", () => {
        const withLoading = toSets([{}, { isLoading: true }, {}]);

        assert.equal(getMatchingBreakpoints(withLoading, [false, false, true], "first"), undefined);
        assert.equal(getMatchingKeys(getMatchingBreakpoints(withLoading, [true, false, true], "first")), "0");
    });

    it("skips loading sets in all matching mode, unless nothing matches", () => {
        const withLoading = toSets([{}, { isLoading: true }, {}]);

        assert.equal(getMatchingKeys(getMatchingBreakpoints(withLoading, [false, true, true], "all")), "2");
        assert.equal(getMatchingBreakpoints(withLoading, [false, true, false], "all"), undefined);
    });
});

describe("getMatchingKeys and getBreakpointsByKeys", () => {
    it("convert between sets and keys", () => {
        const sets = toSets([{ name: "a" }, { name: "b" }, { name: "c" }]);

        assert.equal(getMatchingKeys(undefined), undefined);
        assert.equal(getMatchingKeys([sets[0], sets[2]]), "0,2");
        assert.deepEqual(getBreakpointsByKeys(sets, "0,2"), [sets[0], sets[2]]);
        assert.deepEqual(getBreakpointsByKeys(sets, ""), []);
    });
});

describe("getToleranceRanges", () => {
    it("returns the ranges as they are without tolerance", () => {
        const ranges = [{ minWidth: 10, maxWidth: 100 }];

        assert.equal(getToleranceRanges(ranges, 0), ranges);
        assert.equal(getToleranceRanges(ranges, -5), ranges);
    });

    it("adds widened and narrowed ranges", () => {
        assert.deepEqual(getToleranceRanges([{ minWidth: 100, maxWidth: 300 }], 20), [
            { minWidth: 100, maxWidth: 300 },
            { minWidth: 80, maxWidth: 320 },
            { minWidth: 120, maxWidth: 280 }
        ]);
    });

    it("leaves out a widened minimum of 0 or less", () => {
        assert.equal(getToleranceRanges([{ minWidth: 10, maxWidth: 1000 }], 20)[1].minWidth, undefined);
    });

    it("narrows a bounded range by at most a quarter of its width", () => {
        assert.deepEqual(getToleranceRanges([{ minWidth: 768, maxWidth: 800 }], 20)[2], {
            minWidth: 776,
            maxWidth: 792
        });
        assert.deepEqual(getToleranceRanges([{ maxWidth: 768 }], 20)[2], { minWidth: undefined, maxWidth: 748 });
    });
});

describe("getTolerantMatching", () => {
    it("switches at the breakpoints without tolerance", () => {
        assert.deepEqual(resize(PHONE_TABLET_DESKTOP, 0, "all", [767, 768, 991, 992]), ["0", "1", "1", "2"]);
    });

    it("switches past the breakpoint by the tolerance, in both directions", () => {
        assert.deepEqual(resize(PHONE_TABLET_DESKTOP, 20, "all", [700, 770, 787, 788, 760, 749, 748, 747]), [
            "0",
            "0",
            "0",
            "1",
            "1",
            "1",
            "1",
            "0"
        ]);
    });

    it("follows the breakpoints exactly for the first content", () => {
        assert.deepEqual(resize(PHONE_TABLET_DESKTOP, 20, "all", [770]), ["1"]);
    });

    it("switches to the matching set after a large jump", () => {
        assert.deepEqual(resize(PHONE_TABLET_DESKTOP, 20, "all", [700, 1000, 700, 1300]), ["0", "2", "0", "2"]);
    });

    it("never shows adjacent sets together around a narrow range", () => {
        const ranges = [{ maxWidth: 768 }, { minWidth: 768, maxWidth: 800 }, { minWidth: 800 }];

        assert.deepEqual(resize(ranges, 20, "all", [700, 775, 776, 790, 819, 820]), ["0", "0", "1", "1", "1", "2"]);
    });

    it("keeps the fallback content within the tolerance", () => {
        assert.deepEqual(resize([{ maxWidth: 768 }], 20, "all", [700, 787, 788, 770, 748, 747]), [
            "0",
            "0",
            "fallback",
            "fallback",
            "fallback",
            "0"
        ]);
    });

    it("ignores later sets in first matching mode", () => {
        // The second set matches every width, so it would always break the tolerance of the first one
        assert.deepEqual(resize([{ maxWidth: 992 }, {}], 20, "first", [900, 1011, 1012, 980, 973, 972, 971]), [
            "0",
            "0",
            "1",
            "1",
            "1",
            "1",
            "0"
        ]);
    });
});

describe("formatRange", () => {
    it("describes the range in the unit", () => {
        assert.equal(formatRange(768, 992, "px"), "768px ≤ width < 992px");
        assert.equal(formatRange(37.5, undefined, "em"), "width ≥ 37.5em");
        assert.equal(formatRange(undefined, 48, "em"), "width < 48em");
        assert.equal(formatRange(undefined, undefined, "px"), "Any width");
    });

    it("rounds long decimals and shows expressions as they are", () => {
        assert.equal(formatRange(1000 / 3, undefined, "px"), "width ≥ 333.333px");
        assert.equal(formatRange("$currentObject/Min", undefined, "px"), "width ≥ $currentObject/Min");
    });
});

describe("getBreakpointCaption", () => {
    it("labels a set with its name, or else with its preset", () => {
        assert.equal(
            getBreakpointCaption({ range: "custom", name: "'Mobile'", maxWidth: "600" }, "px", "atlas"),
            "Mobile: width < 600px"
        );
        assert.equal(getBreakpointCaption({ range: "tablet", name: "" }, "em", "atlas"), "Tablet: 48em ≤ width < 62em");
        assert.equal(
            getBreakpointCaption({ range: "custom", name: "", minWidth: "500" }, "px", "atlas"),
            "width ≥ 500px"
        );
    });

    it("marks preset widths as the Atlas default with theme widths", () => {
        assert.equal(
            getBreakpointCaption({ range: "phone", name: "" }, "px", "theme"),
            "Phone: width < 768px (Atlas default)"
        );
        assert.equal(
            getBreakpointCaption({ range: "custom", name: "", maxWidth: "600" }, "px", "theme"),
            "width < 600px"
        );
    });
});

describe("parseNameExpression", () => {
    it("unquotes string literals", () => {
        assert.deepEqual(parseNameExpression("'Mobile'"), { text: "Mobile", isLiteral: true });
        assert.deepEqual(parseNameExpression(" 'It''s' "), { text: "It's", isLiteral: true });
        assert.deepEqual(parseNameExpression("''"), { text: "", isLiteral: true });
    });

    it("returns other expressions as they are", () => {
        assert.deepEqual(parseNameExpression("$currentObject/Name"), {
            text: "$currentObject/Name",
            isLiteral: false
        });
        assert.equal(parseNameExpression(""), undefined);
        assert.equal(parseNameExpression(undefined), undefined);
    });
});

describe("parseWidthExpression", () => {
    it("parses number literals", () => {
        assert.equal(parseWidthExpression("768"), 768);
        assert.equal(parseWidthExpression(" 37.5 "), 37.5);
        assert.equal(parseWidthExpression("-1"), -1);
    });

    it("returns other expressions as text", () => {
        assert.equal(parseWidthExpression("$currentObject/Width"), "$currentObject/Width");
        assert.equal(parseWidthExpression(""), undefined);
    });
});
