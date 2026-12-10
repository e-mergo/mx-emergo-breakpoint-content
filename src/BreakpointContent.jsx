import { createElement } from "react";
import { BreakpointContainer } from "./components/BreakpointContainer";
import { ATLAS_BREAKPOINTS, getPresetRange, getRangePreset } from "./util/range-presets";
import { getThemeBreakpoints } from "./util/theme-breakpoints";
import "./ui/BreakpointContent.scss";

/**
 * Return the number of a number expression
 *
 * @param  {Object} expression Number expression value, or undefined when not set.
 * @return {Number} Number, or undefined when not set or not available
 */
const toNumber = expression => {
    const value = expression?.value;

    // Expression values are Big numbers
    return undefined === value || null === value ? undefined : Number(value.toString());
};

/**
 * Return whether an expression is loading without a value
 *
 * While an expression reloads, like after its object changed, it can still hold its
 * previous value. That value is used meanwhile, so the expression only counts as
 * loading while it has no value at all.
 *
 * @param  {Object}  expression Expression value, or undefined when not set.
 * @return {Boolean} Whether the expression is loading without a value
 */
const isPending = expression => "loading" === expression?.status && undefined === expression.value;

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
 * @param  {Object} breakpoint   Breakpoint set attribute.
 * @param  {String} unit         Either "px" or "em".
 * @param  {String} presetWidths Either "atlas" for the Atlas UI defaults or "theme" for the widths of the theme.
 * @return {Object} Range with `minWidth` and `maxWidth` in the unit
 */
const getRange = (breakpoint, unit, presetWidths) => {
    const preset = getRangePreset(breakpoint.range);

    return preset
        ? getPresetRange(preset, unit, "theme" === presetWidths ? getThemeBreakpoints() : ATLAS_BREAKPOINTS)
        : { minWidth: toNumber(breakpoint.minWidth), maxWidth: toNumber(breakpoint.maxWidth) };
};

/**
 * BreakpointContent element
 *
 * @since 1.0.0
 *
 * @param {String}    options.class           Mendix widget class name.
 * @param {Object}    options.style           Mendix widget element styles.
 * @param {String}    options.widthSource     Width source attribute.
 * @param {Object}    options.parentSelector  Parent selector expression.
 * @param {Object}    options.exposeWidth     Expose width expression.
 * @param {String}    options.matchMode       Match mode attribute.
 * @param {String}    options.inactiveContent Inactive content attribute.
 * @param {Object}    options.tolerance       Switch tolerance expression.
 * @param {Object}    options.switchDelay     Switch delay expression.
 * @param {String}    options.transition      Switch transition attribute.
 * @param {String}    options.unit            Width unit attribute.
 * @param {String}    options.presetWidths    Preset widths attribute.
 * @param {Array}     options.breakpoints     Breakpoint sets attribute.
 * @param {ReactNode} options.fallbackContent Fallback content widgets.
 * @param {Object}    options.fallbackClass   Fallback class expression.
 * @param {Object}    options.activeAttribute Active set attribute.
 * @param {Object}    options.onChange        On change action.
 * @param {Object}    options.runOnFirstShow  Run on first show expression.
 */
export function BreakpointContent({
    class: className,
    style,
    widthSource,
    parentSelector,
    exposeWidth,
    matchMode,
    inactiveContent,
    tolerance,
    switchDelay,
    transition,
    unit,
    presetWidths,
    breakpoints,
    fallbackContent,
    fallbackClass,
    activeAttribute,
    onChange,
    runOnFirstShow
}) {
    return (
        <BreakpointContainer
            className={className}
            style={style}
            widthSource={widthSource}
            parentSelector={parentSelector?.value?.trim()}
            isParentSelectorLoading={"loading" === parentSelector?.status}
            exposeWidth={true === exposeWidth?.value}
            matchMode={matchMode}
            inactiveContent={inactiveContent}
            tolerance={Math.max(0, toNumber(tolerance) || 0)}
            switchDelay={toNumber(switchDelay) || 0}
            transition={transition}
            unit={unit}
            breakpoints={breakpoints.map((breakpoint, index) => ({
                key: index,
                position: index + 1,
                name: breakpoint.name?.value ?? "",
                ...getRange(breakpoint, unit, presetWidths),
                activeClass: breakpoint.activeClass?.value,
                content: breakpoint.content,
                // Each set waits for its own expressions
                isLoading: getWidthExpressions(breakpoint).some(isPending),
                // A width that cannot be evaluated is not the same as no width, so the set never matches
                isUnavailable: getWidthExpressions(breakpoint).some(value => "unavailable" === value?.status),
                isNameLoading: isPending(breakpoint.name)
            }))}
            fallbackContent={fallbackContent}
            fallbackClass={fallbackClass?.value}
            activeAttribute={activeAttribute}
            onChange={onChange}
            runOnFirstShow={isPending(runOnFirstShow) ? undefined : false !== runOnFirstShow?.value}
        />
    );
}
