import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getPreviewSetIndex } from "../src/util/preview-set";

describe("getPreviewSetIndex", () => {
    it("returns the index of an existing position", () => {
        assert.equal(getPreviewSetIndex(1, 3), 0);
        assert.equal(getPreviewSetIndex(3, 3), 2);
    });

    it("shows all sets for 0 or a position that does not exist", () => {
        [0, -1, 4, 1.5, undefined].forEach(position =>
            assert.equal(getPreviewSetIndex(position, 3), undefined, String(position))
        );
    });
});
