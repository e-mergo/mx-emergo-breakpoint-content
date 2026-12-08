import { createElement } from "react";
import classNames from "classnames";
import { getBreakpointCaption } from "./util/breakpoints";
import { getFallbackCaption } from "./util/range-coverage";
import styles from "./ui/BreakpointContent.scss";

/**
 * Widget preview element
 *
 * Renders the drop zones of every breakpoint set and the fallback content in design
 * mode, each captioned with its range. The width is not measured, as all content
 * must stay editable.
 *
 * @since 1.0.0
 *
 * @param {String} options.class           Mendix widget class name.
 * @param {Object} options.styleObject     Mendix widget element styles.
 * @param {Array}  options.breakpoints     Breakpoint sets attribute.
 * @param {Object} options.fallbackContent Fallback content widgets.
 * @param {String} options.unit            Width unit attribute.
 */
export function preview({ class: className, styleObject, breakpoints, fallbackContent, unit }) {
    return (
        <div
            className={classNames("widget-breakpoint-content", "widget-breakpoint-content-preview", className)}
            style={styleObject}
        >
            {breakpoints.map((breakpoint, index) => (
                <breakpoint.content.renderer key={index} caption={getBreakpointCaption(breakpoint, unit)}>
                    <div />
                </breakpoint.content.renderer>
            ))}
            <fallbackContent.renderer caption={getFallbackCaption(breakpoints, unit)}>
                <div />
            </fallbackContent.renderer>
        </div>
    );
}

/**
 * Return the widget preview styles
 *
 * @since 1.0.0
 *
 * @return {String} CSS styles
 */
export function getPreviewCss() {
    return styles;
}
