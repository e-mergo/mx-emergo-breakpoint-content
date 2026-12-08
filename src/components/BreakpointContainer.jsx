import { createElement, Fragment } from "react";
import classNames from "classnames";
import { getMatchingBreakpoints, toMediaQuery } from "../util/breakpoints";
import { useChangeAction } from "../util/use-change-action";
import { useElementMatches } from "../util/use-element-matches";
import { useMediaQueryMatches } from "../util/use-media-query-matches";
import { useShownKeys } from "../util/use-shown-keys";

// Key of the fallback content, which differs from the numeric keys of the sets
const FALLBACK_KEY = "fallback";

/**
 * BreakpointContainer element
 *
 * Renders the content of the breakpoint sets that match the width. In viewport mode
 * each set is matched with a media query, in container mode with the measured width
 * of the widget itself. In both modes the widget only re-renders when a breakpoint
 * is crossed. When no set matches, the fallback content is rendered. Sets whose widths
 * are still loading are left out until they are known, see {@link getMatchingBreakpoints}.
 * While the matches cannot be decided yet, nothing is rendered.
 *
 * Each set keeps its key, so content that stays visible across a resize is not
 * remounted. When inactive content is hidden, content stays on the page once it has
 * been shown, in a wrapper that is hidden while its set does not match.
 *
 * @since 1.0.0
 *
 * @param {String}    options.className       Widget class name.
 * @param {Object}    options.style           Widget element styles.
 * @param {String}    options.widthSource     Either "viewport" or "container".
 * @param {String}    options.matchMode       Either "all" or "first".
 * @param {String}    options.inactiveContent Either "remove" or "hide".
 * @param {Array}     options.breakpoints     Breakpoint sets with `key`, `position`, `name`, `minWidth`, `maxWidth`, `activeClass`, `content`, `isLoading` and `isNameLoading`.
 * @param {ReactNode} options.fallbackContent Content rendered when no set matches.
 * @param {String}    options.fallbackClass   Class names added when no set matches.
 * @param {Object}    options.onChange        Action run when the matching sets change, or undefined when not set.
 */
export function BreakpointContainer({
    className,
    style,
    widthSource,
    matchMode,
    inactiveContent,
    breakpoints,
    fallbackContent,
    fallbackClass,
    onChange
}) {
    const isViewport = "viewport" === widthSource;
    const [ref, containerMatches] = useElementMatches(!isViewport, breakpoints);
    const viewportMatches = useMediaQueryMatches(
        isViewport ? breakpoints.map(breakpoint => toMediaQuery(breakpoint.minWidth, breakpoint.maxWidth)) : []
    );

    // Whether each set matches, or undefined while the container is not yet measured
    const matches = isViewport ? viewportMatches : containerMatches;

    // Only match once the width is known, to prevent showing the wrong content
    const matching = undefined === matches ? undefined : getMatchingBreakpoints(breakpoints, matches, matchMode);

    // Only run the action once all sets are known, so it does not run for an intermediate result
    const isSettled = !breakpoints.some(breakpoint => breakpoint.isLoading || breakpoint.isNameLoading);

    useChangeAction(onChange, isSettled ? matching : undefined);

    // Keys of the visible content: the matching sets, or else the fallback content
    let visibleKeys = [];

    if (matching) {
        visibleKeys = matching.length ? matching.map(breakpoint => breakpoint.key) : [FALLBACK_KEY];
    }

    const isHideMode = "hide" === inactiveContent;
    const keptKeys = useShownKeys(isHideMode, visibleKeys);

    // Render the kept content in list order, with the fallback content last
    const content = [
        ...breakpoints.map(breakpoint => [breakpoint.key, breakpoint.content]),
        [FALLBACK_KEY, fallbackContent]
    ]
        .filter(([key]) => keptKeys.includes(key))
        .map(([key, node]) =>
            isHideMode ? (
                <div key={key} className="widget-breakpoint-content-set" hidden={!visibleKeys.includes(key)}>
                    {node}
                </div>
            ) : (
                <Fragment key={key}>{node}</Fragment>
            )
        );

    return (
        <div
            ref={ref}
            className={classNames(
                "widget-breakpoint-content",
                `widget-breakpoint-content-${widthSource}`,
                className,
                // Add the classes of the shown sets, or of the fallback content
                matching && (matching.length ? matching.map(breakpoint => breakpoint.activeClass) : fallbackClass)
            )}
            style={style}
        >
            {content}
        </div>
    );
}
