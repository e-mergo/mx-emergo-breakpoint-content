import { createElement } from "react";
import { BreakpointContainer } from "./components/BreakpointContainer";
import { getRangePreset } from "./util/range-presets";
import "./ui/BreakpointContent.scss";

/**
 * Return the width in pixels of a width expression
 *
 * @param  {Object} bound Integer expression value, or undefined when not set.
 * @return {Number} Width in pixels, or undefined when not set or not available
 */
const toWidth = bound => {
    const value = bound?.value;

    // Expression values are Big numbers
    return undefined === value || null === value ? undefined : Number(value.toString());
};

/**
 * Return the width expressions that apply to a breakpoint set
 *
 * Preset ranges have fixed widths, so their width expressions are ignored.
 *
 * @param  {Object} breakpoint Breakpoint set attribute.
 * @return {Array}  Minimum and maximum width expression values
 */
const getWidthExpressions = breakpoint =>
    getRangePreset(breakpoint.range) ? [] : [breakpoint.minWidth, breakpoint.maxWidth];

/**
 * Return the range of a breakpoint set
 *
 * @param  {Object} breakpoint Breakpoint set attribute.
 * @return {Object} Range with `minWidth` and `maxWidth` in pixels
 */
const getRange = breakpoint => {
    const preset = getRangePreset(breakpoint.range);

    return preset
        ? { minWidth: preset.minWidth, maxWidth: preset.maxWidth }
        : { minWidth: toWidth(breakpoint.minWidth), maxWidth: toWidth(breakpoint.maxWidth) };
};

/**
 * BreakpointContent element
 *
 * @since 1.0.0
 *
 * @param {String}    options.class           Mendix widget class name.
 * @param {Object}    options.style           Mendix widget element styles.
 * @param {String}    options.widthSource     Width source attribute.
 * @param {String}    options.matchMode       Match mode attribute.
 * @param {String}    options.inactiveContent Inactive content attribute.
 * @param {Array}     options.breakpoints     Breakpoint sets attribute.
 * @param {ReactNode} options.fallbackContent Fallback content widgets.
 * @param {Object}    options.fallbackClass   Fallback class expression.
 * @param {Object}    options.onChange        On change action.
 */
export function BreakpointContent({
    class: className,
    style,
    widthSource,
    matchMode,
    inactiveContent,
    breakpoints,
    fallbackContent,
    fallbackClass,
    onChange
}) {
    return (
        <BreakpointContainer
            className={className}
            style={style}
            widthSource={widthSource}
            matchMode={matchMode}
            inactiveContent={inactiveContent}
            breakpoints={breakpoints.map((breakpoint, index) => ({
                key: index,
                position: index + 1,
                name: breakpoint.name?.value ?? "",
                ...getRange(breakpoint),
                activeClass: breakpoint.activeClass?.value,
                content: breakpoint.content,
                // Each set waits for its own expressions
                isLoading: getWidthExpressions(breakpoint).some(value => "loading" === value?.status),
                isNameLoading: "loading" === breakpoint.name?.status
            }))}
            fallbackContent={fallbackContent}
            fallbackClass={fallbackClass?.value}
            onChange={onChange}
        />
    );
}
