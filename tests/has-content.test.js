import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createElement, Fragment } from "react";
import { hasContent } from "../src/util/has-content";

describe("hasContent", () => {
    it("treats empty values as no content", () => {
        [null, undefined, false, true, "", []].forEach(node => assert.equal(hasContent(node), false, String(node)));
    });

    it("looks inside fragments and lists", () => {
        assert.equal(hasContent(createElement(Fragment, null)), false);
        assert.equal(hasContent(createElement(Fragment, null, null, [false])), false);
        assert.equal(hasContent([null, createElement(Fragment, null, "text")]), true);
    });

    it("treats elements and text as content", () => {
        assert.equal(hasContent(createElement("div")), true);
        assert.equal(hasContent("text"), true);
        assert.equal(hasContent(0), true);
    });
});
