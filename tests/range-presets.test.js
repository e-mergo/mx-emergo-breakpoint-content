import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ATLAS_BREAKPOINTS, getPresetRange, getRangePreset, rangePresets } from "../src/util/range-presets";

describe("getPresetRange", () => {
    it("uses the Atlas UI breakpoints by default", () => {
        assert.deepEqual(getPresetRange(rangePresets.phone, "px"), { minWidth: undefined, maxWidth: 768 });
        assert.deepEqual(getPresetRange(rangePresets.tablet, "px"), { minWidth: 768, maxWidth: 992 });
        assert.deepEqual(getPresetRange(rangePresets.extraLarge, "px"), { minWidth: 1200, maxWidth: undefined });
    });

    it("divides the widths by 16 in em", () => {
        assert.deepEqual(getPresetRange(rangePresets.small, "em"), { minWidth: 36, maxWidth: 48 });
    });

    it("uses other breakpoints by name", () => {
        const breakpoints = { ...ATLAS_BREAKPOINTS, md: 800 };

        assert.deepEqual(getPresetRange(rangePresets.tablet, "px", breakpoints), { minWidth: 800, maxWidth: 992 });
        assert.deepEqual(getPresetRange(rangePresets.phone, "em", breakpoints), { minWidth: undefined, maxWidth: 50 });
    });

    it("only names known breakpoints", () => {
        Object.values(rangePresets).forEach(preset => {
            [preset.minWidth, preset.maxWidth]
                .filter(name => undefined !== name)
                .forEach(name => assert.ok(name in ATLAS_BREAKPOINTS, `${preset.caption} uses ${name}`));
        });
    });
});

describe("getRangePreset", () => {
    it("returns the preset, or undefined for a custom range", () => {
        assert.equal(getRangePreset("desktop"), rangePresets.desktop);
        assert.equal(getRangePreset("custom"), undefined);
    });
});
