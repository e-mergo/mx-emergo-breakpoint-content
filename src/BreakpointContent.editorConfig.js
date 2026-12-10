import { hideNestedPropertiesIn, hidePropertiesIn } from "@mendix/pluggable-widgets-tools";
import {
    getBreakpointCaption,
    getDesignTimeRange,
    parseNameExpression,
    parseWidthExpression
} from "./util/breakpoints";
import { getFallbackCaption, getFallbackIntervals, getUncoveredParts, toInterval } from "./util/range-coverage";
import { getPreviewSetIndex } from "./util/preview-set";
import { getRangePreset } from "./util/range-presets";
import { getSelectorProblem } from "./util/selector-check";

// Captions of the Measure width of options, as shown in Studio Pro
const widthSourceCaptions = {
    viewport: "Viewport",
    container: "Container",
    parent: "Parent element"
};

/**
 * Control visibility of properties in Studio Pro
 *
 * @since 1.0.0
 *
 * @param  {Object}     values            Widget property values.
 * @param  {Properties} defaultProperties Widget properties.
 * @param  {String}     target            Studio Pro target.
 * @return {Properties} Widget properties
 */
export function getProperties(values, defaultProperties, target) {
    // The parent selector only applies to parent measuring
    if ("parent" !== values.widthSource) {
        hidePropertiesIn(defaultProperties, values, ["parentSelector"]);
    }

    // The viewport width is already available in CSS
    if ("viewport" === values.widthSource) {
        hidePropertiesIn(defaultProperties, values, ["exposeWidth"]);
    }

    // The first run only applies to the action
    if (!values.onChange) {
        hidePropertiesIn(defaultProperties, values, ["runOnFirstShow"]);
    }

    // The preset widths only apply to sets with a preset range
    if (!values.breakpoints.some(breakpoint => getRangePreset(breakpoint.range))) {
        hidePropertiesIn(defaultProperties, values, ["presetWidths"]);
    }

    // Preset ranges have fixed widths
    values.breakpoints.forEach((breakpoint, index) => {
        if (getRangePreset(breakpoint.range)) {
            hideNestedPropertiesIn(defaultProperties, values, "breakpoints", index, ["minWidth", "maxWidth"]);
        }
    });

    return defaultProperties;
}

/**
 * Return the configuration problems to show in Studio Pro
 *
 * Only literal widths and names can be checked, as other expressions cannot be evaluated in Studio Pro.
 *
 * @since 1.0.0
 *
 * @param  {Object} values Widget property values.
 * @return {Array}  Problems
 */
export function check(values) {
    const problems = [];

    /**
     * Add a problem for a property of a breakpoint set
     *
     * @param  {Number} index    Index of the breakpoint set.
     * @param  {String} property Property key of the breakpoint set.
     * @param  {String} severity Either "error" or "warning".
     * @param  {String} message  Problem message.
     * @return {Void}
     */
    const report = (index, property, severity, message) => {
        // Nested property paths use a 1-based index
        problems.push({ property: `breakpoints/${index + 1}/${property}`, severity, message });
    };

    // Holds the literal names of the sets checked so far
    const usedNames = new Set();
    const isFirstMode = "first" === values.matchMode;

    values.breakpoints.forEach((breakpoint, index) => {
        const { minWidth, maxWidth } = getDesignTimeRange(breakpoint, values.unit);

        // Require a range that can contain any width
        if ("number" === typeof minWidth && "number" === typeof maxWidth && minWidth >= maxWidth) {
            report(
                index,
                "maxWidth",
                "error",
                "The maximum width must be larger than the minimum width, otherwise the content is never shown."
            );
        }

        // In first matching mode a set is never shown when the sets before it cover all its widths
        const interval = toInterval({ minWidth, maxWidth });

        if (isFirstMode && interval && interval[0] < interval[1]) {
            const earlierIntervals = values.breakpoints
                .slice(0, index)
                .map(earlier => toInterval(getDesignTimeRange(earlier, values.unit)))
                .filter(Boolean);

            if (!getUncoveredParts(interval, earlierIntervals).length) {
                report(
                    index,
                    "range",
                    "warning",
                    "This breakpoint set is never shown, because the breakpoint sets before it already match all its widths. In First matching mode only the first matching set is shown."
                );
            }
        }

        // Report sets without content that change nothing. An empty set still hides the fallback
        // content, hides the sets after it in first matching mode, adds its class or runs the action.
        if (
            !breakpoint.content?.widgetCount &&
            !(breakpoint.activeClass || "").trim() &&
            !values.onChange &&
            !values.fallbackContent?.widgetCount &&
            !(isFirstMode && index < values.breakpoints.length - 1)
        ) {
            report(
                index,
                "content",
                "warning",
                "This breakpoint set has no content, so it has no effect. Add widgets to its content or remove the set."
            );
        }

        // Names identify the set, so they should be unique
        const name = parseNameExpression(breakpoint.name);

        if (name?.isLiteral) {
            if (usedNames.has(name.text)) {
                report(
                    index,
                    "name",
                    "warning",
                    `Another breakpoint set is also named '${name.text}', so the On change action cannot tell them apart.`
                );
            }

            usedNames.add(name.text);
        }
    });

    // A negative delay switches right away
    if (parseWidthExpression(values.switchDelay) < 0) {
        problems.push({
            property: "switchDelay",
            severity: "warning",
            message: "The switch delay is negative, so the content switches right away. Use 0 or more milliseconds."
        });
    }

    // Check a fixed parent selector, as far as possible without a page
    const parentSelector = parseNameExpression(values.parentSelector);
    const selectorProblem =
        "parent" === values.widthSource && parentSelector?.isLiteral
            ? getSelectorProblem(parentSelector.text)
            : undefined;

    if (selectorProblem) {
        problems.push({ property: "parentSelector", severity: "warning", message: selectorProblem });
    }

    // A negative tolerance switches exactly at the breakpoints
    if (parseWidthExpression(values.tolerance) < 0) {
        problems.push({
            property: "tolerance",
            severity: "warning",
            message:
                "The switch tolerance is negative, so the content switches exactly at the breakpoints. Use 0 or more."
        });
    }

    // Report a preview set that does not exist, as design mode then shows all sets
    const count = values.breakpoints.length;
    const previewSet = values.previewSet;

    if (previewSet && undefined === getPreviewSetIndex(previewSet, count)) {
        problems.push({
            property: "previewSet",
            severity: "warning",
            message: `There is no breakpoint set at position ${previewSet}, so design mode shows all sets. Use a position from 1 to ${count}, or 0 for all sets.`
        });
    }

    // Report fallback content that is never shown
    if (values.fallbackContent?.widgetCount && 0 === getFallbackIntervals(values.breakpoints, values.unit)?.length) {
        problems.push({
            property: "fallbackContent",
            severity: "warning",
            message: "The breakpoint sets match all widths, so the fallback content is never shown."
        });
    }

    return problems;
}

/**
 * Return the widget appearance definition
 *
 * Shows a drop zone per breakpoint set, captioned with its range, and the fallback content.
 *
 * @since 1.0.0
 *
 * @param  {Object}  values     Widget property values.
 * @param  {Boolean} isDarkMode Whether Studio Pro uses the dark theme.
 * @param  {Array}   version    Studio Pro version.
 * @return {Object}  Preview definition
 */
export function getPreview(values, isDarkMode, version) {
    // Color for secondary text
    const mutedColor = isDarkMode ? "#A6A6A6" : "#6C717C";

    /**
     * Return the preview of a captioned drop zone
     *
     * @param  {String} caption     Caption shown above the drop zone.
     * @param  {Object} property    Widgets property value.
     * @param  {String} placeholder Drop zone placeholder.
     * @return {Object} Preview definition
     */
    const getDropZonePreview = (caption, property, placeholder) => ({
        type: "Container",
        borders: true,
        children: [
            { type: "Container", padding: 4, children: [{ type: "Text", content: caption, fontColor: mutedColor }] },
            { type: "DropZone", property, placeholder }
        ]
    });

    return {
        type: "Container",
        children: [
            ...values.breakpoints.map(breakpoint => ({
                type: "Selectable",
                object: breakpoint,
                child: getDropZonePreview(
                    getBreakpointCaption(breakpoint, values.unit, values.presetWidths),
                    breakpoint.content,
                    "Breakpoint content"
                )
            })),
            getDropZonePreview(
                getFallbackCaption(values.breakpoints, values.unit),
                values.fallbackContent,
                "Fallback content"
            )
        ]
    };
}

/**
 * Return the custom widget caption
 *
 * Shows which width is measured and how many breakpoint sets there are, like
 * "Breakpoint Content (Container, 3 sets)", to tell widgets apart on a page.
 *
 * @since 1.0.0
 *
 * @param  {Object} values   Widget property values.
 * @param  {String} platform Studio Pro platform.
 * @return {String} Custom caption
 */
export function getCustomCaption(values, platform) {
    const source = widthSourceCaptions[values.widthSource] ?? widthSourceCaptions.viewport;
    const count = values.breakpoints.length;

    return `Breakpoint Content (${source}, ${count} ${1 === count ? "set" : "sets"})`;
}
