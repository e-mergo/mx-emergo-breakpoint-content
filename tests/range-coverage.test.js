import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    formatInterval,
    getFallbackCaption,
    getFallbackIntervals,
    getUncoveredParts,
    toInterval
} from "../src/util/range-coverage";

describe("toInterval", () => {
    it("starts at 0 and ends at infinity without bounds", () => {
        assert.deepEqual(toInterval({ minWidth: undefined, maxWidth: 768 }), [0, 768]);
        assert.deepEqual(toInterval({ minWidth: 992, maxWidth: undefined }), [992, Infinity]);
        assert.deepEqual(toInterval({ minWidth: -10, maxWidth: 5 }), [0, 5]);
    });

    it("is undefined for dynamic widths", () => {
        assert.equal(toInterval({ minWidth: "$currentObject/Min", maxWidth: 768 }), undefined);
    });
});

describe("getUncoveredParts", () => {
    it("returns the gaps between the intervals", () => {
        assert.deepEqual(
            getUncoveredParts(
                [0, Infinity],
                [
                    [992, Infinity],
                    [0, 768]
                ]
            ),
            [[768, 992]]
        );
    });

    it("handles overlapping and empty intervals", () => {
        assert.deepEqual(
            getUncoveredParts(
                [0, 1000],
                [
                    [0, 500],
                    [400, 600],
                    [700, 700]
                ]
            ),
            [[600, 1000]]
        );
    });

    it("returns nothing when the interval is covered", () => {
        assert.deepEqual(getUncoveredParts([768, 992], [[0, Infinity]]), []);
    });
});

describe("getFallbackIntervals and getFallbackCaption", () => {
    it("lists the widths without a set", () => {
        const breakpoints = [{ range: "phone" }, { range: "desktop" }];

        assert.deepEqual(getFallbackIntervals(breakpoints, "px"), [[768, 992]]);
        assert.equal(getFallbackCaption(breakpoints, "px"), "Fallback content: 768px ≤ width < 992px");
        assert.equal(getFallbackCaption(breakpoints, "em"), "Fallback content: 48em ≤ width < 62em");
    });

    it("tells when the fallback content is never shown", () => {
        assert.equal(
            getFallbackCaption([{ range: "phone" }, { range: "tabletDesktop" }], "px"),
            "Fallback content: never shown"
        );
    });

    it("leaves out the widths when a set has dynamic widths", () => {
        const breakpoints = [{ range: "custom", minWidth: "$currentObject/Min", maxWidth: "" }];

        assert.equal(getFallbackIntervals(breakpoints, "px"), undefined);
        assert.equal(getFallbackCaption(breakpoints, "px"), "Fallback content");
    });
});

describe("formatInterval", () => {
    it("leaves out a start of 0 and an end of infinity", () => {
        assert.equal(formatInterval([0, 768], "px"), "width < 768px");
        assert.equal(formatInterval([992, Infinity], "px"), "width ≥ 992px");
        assert.equal(formatInterval([0, Infinity], "px"), "Any width");
    });
});
