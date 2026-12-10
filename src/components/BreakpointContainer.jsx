import { createElement, Fragment, useEffect, useState } from "react";
import classNames from "classnames";
import { getToleranceRanges, toMediaQuery } from "../util/breakpoints";
import { getDefaultFontSize } from "../util/default-font-size";
import { hasContent } from "../util/has-content";
import { useActiveAttribute } from "../util/use-active-attribute";
import { useChangeAction } from "../util/use-change-action";
import { useDelayedMatching } from "../util/use-delayed-matching";
import { useElementMatches } from "../util/use-element-matches";
import { useEnteringKeys } from "../util/use-entering-keys";
import { useFocusRecovery } from "../util/use-focus-recovery";
import { useKeptMatching } from "../util/use-kept-matching";
import { useMediaQueryMatches } from "../util/use-media-query-matches";
import { useShownKeys } from "../util/use-shown-keys";
import { useTolerantMatching } from "../util/use-tolerant-matching";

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
 * While the matches cannot be decided yet, nothing is rendered. Once all widths have been
 * known, the shown sets stay shown while widths reload, see {@link useKeptMatching}.
 *
 * Each set keeps its key, so content that stays visible across a resize is not
 * remounted. When inactive content is hidden, content stays on the page once it has
 * been shown, in a wrapper that is hidden while its set does not match. When all content
 * is loaded, the content of every set and the fallback content is added the same way,
 * right after the content that matches first is shown.
 *
 * When the visible sets or the fallback content have no content, the widget is not
 * rendered in viewport mode, or hidden when it keeps hidden content or needs its element
 * to find the measured parent. In container mode the element stays to measure its
 * width, marked with an empty class.
 *
 * With a tolerance, shown sets stay shown until the width is past their range by the
 * tolerance, and other sets only appear once the width is inside their range by the
 * tolerance, see {@link useTolerantMatching}.
 *
 * With a switch delay, other sets are only shown once the width stayed in their range for
 * the delay, see {@link useDelayedMatching}. With the fade transition, content that appears
 * with a switch is wrapped like hidden content and fades in, see {@link useEnteringKeys}.
 *
 * When the focused content is removed or hidden by a switch, focus moves to the first
 * focusable element of the shown content, see {@link useFocusRecovery}.
 *
 * The names of the shown sets are set as the `data-breakpoint` attribute, for styling.
 *
 * @since 1.0.0
 *
 * @param {String}    options.className       Widget class name.
 * @param {Object}    options.style           Widget element styles.
 * @param {String}    options.widthSource     Either "viewport", "container" or "parent".
 * @param {String}    options.parentSelector  CSS selector of the measured ancestor in parent mode, or empty for the direct parent.
 * @param {Boolean}   options.isParentSelectorLoading Whether the parent selector is still loading.
 * @param {Boolean}   options.exposeWidth     Whether to set the measured width as CSS custom properties.
 * @param {String}    options.matchMode       Either "all" or "first".
 * @param {String}    options.inactiveContent Either "remove", "hide" or "preload".
 * @param {Number}    options.tolerance       Width past a breakpoint, in the unit, before the content switches.
 * @param {Number}    options.switchDelay     Delay in milliseconds before other sets are shown.
 * @param {String}    options.transition      Either "none" or "fade".
 * @param {String}    options.unit            Unit of the widths, either "px" or "em".
 * @param {Array}     options.breakpoints     Breakpoint sets with `key`, `position`, `name`, `minWidth`, `maxWidth`, `activeClass`, `content`, `isLoading`, `isUnavailable` and `isNameLoading`.
 * @param {ReactNode} options.fallbackContent Content rendered when no set matches.
 * @param {String}    options.fallbackClass   Class names added when no set matches.
 * @param {Object}    options.activeAttribute Attribute set to the matching sets, or undefined when not set.
 * @param {Object}    options.onChange        Action run when the matching sets change, or undefined when not set.
 * @param {Boolean}   options.runOnFirstShow  Whether the action runs for the first matching sets, or undefined while not known.
 */
export function BreakpointContainer({
    className,
    style,
    widthSource,
    parentSelector,
    isParentSelectorLoading,
    exposeWidth,
    matchMode,
    inactiveContent,
    tolerance,
    switchDelay,
    transition,
    unit,
    breakpoints,
    fallbackContent,
    fallbackClass,
    activeAttribute,
    onChange,
    runOnFirstShow
}) {
    const isViewport = "viewport" === widthSource;
    const isParent = "parent" === widthSource;

    // The container is measured in pixels, so convert widths in em like media queries do
    const pixelsPerUnit = !isViewport && "em" === unit ? getDefaultFontSize() : 1;
    const toPixels = value => (undefined === value ? undefined : value * pixelsPerUnit);
    // Ranges to match, with their widened and narrowed variants when there is a tolerance
    const ranges = getToleranceRanges(
        breakpoints.map(breakpoint => ({ minWidth: breakpoint.minWidth, maxWidth: breakpoint.maxWidth })),
        tolerance
    );

    const [element, setElement] = useState(null);
    const containerMatches = useElementMatches(
        element,
        // Wait for the selector, to measure the right element from the start
        !isViewport && !(isParent && isParentSelectorLoading),
        ranges.map(range => ({ minWidth: toPixels(range.minWidth), maxWidth: toPixels(range.maxWidth) })),
        isParent,
        parentSelector,
        // The viewport width is already available in CSS
        !isViewport && exposeWidth
    );
    const viewportMatches = useMediaQueryMatches(
        isViewport ? ranges.map(range => toMediaQuery(range.minWidth, range.maxWidth, unit)) : []
    );

    // Whether each range matches, or undefined while the container is not yet measured
    const matches = isViewport ? viewportMatches : containerMatches;

    // Only match once the width is known, to prevent showing the wrong content
    const currentMatching = useTolerantMatching(breakpoints, matches, matchMode);
    const keptMatching = useKeptMatching(breakpoints, currentMatching);
    const matching = useDelayedMatching(breakpoints, keptMatching, switchDelay);

    // Only run the action once all sets are known, so it does not run for an intermediate result
    const isSettled = !breakpoints.some(breakpoint => breakpoint.isLoading || breakpoint.isNameLoading);

    // Set the attribute before the action runs, so the action can use the new value
    useActiveAttribute(activeAttribute, isSettled ? matching : undefined);
    useChangeAction(onChange, isSettled ? matching : undefined, runOnFirstShow);

    // Keys of the visible content: the matching sets, or else the fallback content
    let visibleKeys = [];

    if (matching) {
        visibleKeys = matching.length ? matching.map(breakpoint => breakpoint.key) : [FALLBACK_KEY];
    }

    // Content of the sets in list order, with the fallback content last
    const nodes = [
        ...breakpoints.map(breakpoint => [breakpoint.key, breakpoint.content]),
        [FALLBACK_KEY, fallbackContent]
    ];

    const isPreload = "preload" === inactiveContent;
    const isHideMode = "hide" === inactiveContent || isPreload;
    const shownKeys = useShownKeys(isHideMode, visibleKeys);

    // Load the other content after the visible content is shown, so that is not delayed
    const isVisibleKnown = 0 < visibleKeys.length;
    const [isAllLoaded, setAllLoaded] = useState(false);

    useEffect(() => {
        if (!isPreload || !isVisibleKnown) {
            return undefined;
        }

        // Wait for the next task, so the browser paints the visible content first
        const timeout = setTimeout(() => setAllLoaded(true));

        return () => clearTimeout(timeout);
    }, [isPreload, isVisibleKnown]);

    const keptKeys = isPreload && isAllLoaded ? nodes.map(([key]) => key) : shownKeys;

    // Keep keyboard users in place when the focused content is switched away
    useFocusRecovery(element, visibleKeys.join(","));

    // Fade in the content that appears with a switch
    const isFade = "fade" === transition;
    const enteringKeys = useEnteringKeys(isFade, visibleKeys);

    const isEmpty = !nodes.some(([key, node]) => visibleKeys.includes(key) && hasContent(node));

    // Without visible content, the widget is not rendered, unless it is needed to keep hidden content
    // or to measure its width
    const hasKeptContent = nodes.some(([key, node]) => keptKeys.includes(key) && hasContent(node));

    if (isEmpty && isViewport && !hasKeptContent) {
        return null;
    }

    // Render the kept content, in a wrapper when it can be hidden or animated
    const content = nodes
        .filter(([key]) => keptKeys.includes(key))
        .map(([key, node]) =>
            isHideMode || isFade ? (
                <div
                    key={key}
                    className={classNames("widget-breakpoint-content-set", {
                        "widget-breakpoint-content-set-enter": enteringKeys.includes(key)
                    })}
                    hidden={!visibleKeys.includes(key)}
                >
                    {node}
                </div>
            ) : (
                <Fragment key={key}>{node}</Fragment>
            )
        );

    // Names of the shown sets, separated by spaces, for CSS selectors like [data-breakpoint~="Mobile"]
    const breakpointNames = (matching || [])
        .map(breakpoint => breakpoint.name)
        .filter(Boolean)
        .join(" ");

    return (
        <div
            ref={setElement}
            data-breakpoint={breakpointNames || undefined}
            className={classNames(
                "widget-breakpoint-content",
                `widget-breakpoint-content-${widthSource}`,
                { "widget-breakpoint-content-empty": isEmpty },
                className,
                // Add the classes of the shown sets, or of the fallback content
                matching && (matching.length ? matching.map(breakpoint => breakpoint.activeClass) : fallbackClass)
            )}
            style={style}
            hidden={isEmpty && "container" !== widthSource}
        >
            {content}
        </div>
    );
}
