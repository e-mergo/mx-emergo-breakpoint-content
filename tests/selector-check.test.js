import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSelectorProblem } from "../src/util/selector-check";

describe("getSelectorProblem", () => {
    it("accepts valid selectors", () => {
        [
            ".mx-layoutgrid-col",
            "div",
            "#main",
            ".sidebar .col",
            ".a > .b",
            ".a ~ .b, .c",
            '[class~="x"]',
            '[data-x="a)b"]',
            ":nth-child(2n+1)",
            String.raw`.md\:col-6`,
            String.raw`.a\(b`
        ].forEach(selector => assert.equal(getSelectorProblem(selector), undefined, selector));
    });

    it("reports an empty selector", () => {
        assert.match(getSelectorProblem("  "), /is empty/);
    });

    it("reports unclosed brackets and quotes", () => {
        [".a:not(.b", ".a[title='x'", '.a[title="x]', ".a)"].forEach(selector =>
            assert.match(getSelectorProblem(selector), /unclosed bracket or quote/, selector)
        );
    });

    it("reports a comma or combinator without a selector next to it", () => {
        [".a >", "> .a", ".a,", ".a,,.b", ", .a", ".a ~"].forEach(selector =>
            assert.match(getSelectorProblem(selector), /comma or combinator/, selector)
        );
    });

    it("suggests a dot for a bare name with a hyphen", () => {
        assert.match(getSelectorProblem("mx-layoutgrid-col"), /like '\.mx-layoutgrid-col'/);
        assert.match(getSelectorProblem(".a, mx-name-x"), /like '\.mx-name-x'/);
    });
});
