# Breakpoint Content

Mendix custom widget for rendering widget content between configured breakpoints

**Breakpoint Content** is a Mendix widget created by [E-mergo](https://www.e-mergo.nl). Use this widget to show different widgets depending on the available width. Configure any number of breakpoint sets, each with a minimum width, a maximum width and its own widget content. The widget compares the width of the browser window or of the widget's own container with each set, and only renders the content of the sets that match.

In contrast with hiding content through CSS classes (like Atlas UI's `hide-phone` and `hide-desktop`), content of sets that do not match is not rendered at all. Widgets that are not shown do not load data or run their logic, and form fields are not duplicated on the page. Optionally the widget keeps content on the page once it has been shown, to keep its state when the width changes, or loads all content up front for instant switches.

This widget is [hosted on GitHub](https://github.com/e-mergo/mx-emergo-breakpoint-content). You can report bugs and discuss features on the [issues page](https://github.com/e-mergo/mx-emergo-breakpoint-content/issues).

## Disclaimer

This widget is created free of charge for Mendix developers, personal or professional. E-mergo developers aim to maintain the functionality of this widget with each new release of Mendix. However, this product does not ship with any warranty of support. If you require any updates to the widget or would like to request additional features, please inquire for E-mergo's commercial plans for supporting your widget needs at support@e-mergo.nl.

## Features

Below is a detailed description of the available features of this widget.

### Measure width of

Set which width is compared with the breakpoints.

-   **Viewport** This mode uses the width of the browser window. Each breakpoint set is matched with a CSS media query, so the breakpoints behave exactly like the media queries of your theme, including the scrollbar width and browser zoom. The widget only updates when the window is resized across a breakpoint. The media queries use the range syntax (`width < 768px`), which is supported by all current browsers.
-   **Container** This mode uses the content width of the widget itself, like CSS container queries. Use this mode when the content depends on the space available in a column, sidebar or pop-up rather than on the screen size. The widget then takes the width available to it: the full width of its parent in common layouts, or the space left by the other widgets in a flex row. See Styling.
-   **Parent element** This mode uses the content width of an element around the widget, like a layout grid column or a container. The width of that element does not depend on the content of the widget, so the content cannot switch back and forth between sets. Set the _Parent selector_ to a CSS selector, like `'.mx-layoutgrid-col'` or `'.sidebar'`, to measure the closest element around the widget that matches it. Leave it empty to measure the direct parent element. When the selector is invalid or matches no element around the widget, the direct parent is measured and a warning is logged in the browser console. Check in the browser that the measured element has the width you expect, as Mendix can place wrapper elements between widgets.

### Expose width

In Container and Parent element mode, optionally set the measured width on the widget as CSS custom properties, so the content can be styled by the width, see Styling. The width is the same width the breakpoint sets are matched on, rounded to whole pixels. The properties are updated directly on the element while the width changes, without re-rendering the content. This option is off by default, because each change of the width makes the browser restyle the content. In Viewport mode the width of the browser window is already available in CSS as `100vw`.

### Show

Set which breakpoint sets show their content when more than one set matches the width.

-   **All matching** This mode shows the content of every matching set, in the order of the list.
-   **First matching** This mode only shows the content of the first matching set in the list. Use this mode to define sets from the most to the least specific, ending with a set without minimum and maximum width as the default.

### Unit

Set the unit of the breakpoint widths.

-   **Pixels** The widths are fixed, like the breakpoints of Atlas UI.
-   **Em** The widths follow the text size that the user set in the browser. When a user sets a larger text size, the widget switches to a smaller layout earlier, so the larger text still fits. This improves accessibility for users with low vision.

In Em, 1em is the default text size of the browser, which is 16px unless the user changed it, like in CSS media queries. Page styles like the font size of the theme do not change it. The Range presets are divided by 16, like 48em for Phone instead of 768px, so at the default text size they match the same widths. Container mode converts the measured width with the same text size.

### Preset widths

Set where the Range presets get their widths. Only shown when a set uses a preset.

-   **Atlas defaults** The presets use the default breakpoints of Atlas UI: 576px, 768px, 992px and 1200px.
-   **Theme** The presets use the breakpoints of your theme, read from the `--screen-sm`, `--screen-md`, `--screen-lg` and `--screen-xl` CSS custom properties that Atlas UI sets on the page. Use this when your theme changes the breakpoints, so the presets keep matching helper classes and layout grid of your theme. Values in px, em and rem are supported. A breakpoint that is missing or not a width keeps its Atlas UI default, and a warning is logged in the browser console.

Studio Pro cannot read the theme, so with Theme it still shows the Atlas UI defaults in the captions, marked as _(Atlas default)_, and checks the configuration with those widths. See the FAQ on how to change the breakpoints in your theme.

### Inactive content

Set what happens to the content of a set that no longer matches the width.

-   **Remove** This mode takes the content off the page. Its widgets are loaded again when the set matches again, and any state, like unsaved input in a text box that is not linked to an attribute or the scroll position of a list, is lost.
-   **Hide** This mode keeps the content on the page once it has been shown, and hides it while the set does not match. Input, scroll position and loaded data are kept when the width changes back. Content of a set is only loaded when the set is first shown, so sets that never match are never loaded. Hidden widgets keep running their logic, like refreshing their data.
-   **Hide, load all** This mode works like Hide, but also loads the content of every other set and the fallback content, hidden, right after the matching content is shown. The first switch to another set is then instant, with its data already loaded. This makes the page load slower and loads data that may never be shown, so use it for a few sets whose content takes long to load, like a data grid on desktop and a list view on mobile.

In both Hide modes, hidden content has no size. Widgets that measure themselves when they load, like some charts, may need to be redrawn when they are first shown.

### Switch tolerance

Optionally let the content switch only when the width is past a breakpoint by some margin, in the unit of the widget. A shown set stays shown until the width is outside its range by the tolerance, and another set is only shown once the width is inside its range by the tolerance. With sets that meet at 768px and a tolerance of 20, the content switches up at 788px and back down at 748px. Between those widths, the content that is shown stays.

This prevents content from switching back and forth when the width changes by a few pixels around a breakpoint, like when a scroll bar appears with the new content in Container mode. Unlike the Switch delay, it does not wait, so content switches right away once the width is far enough past the breakpoint. The content on page load follows the breakpoints exactly. Ranges with both a minimum and a maximum width use at most a quarter of their width as tolerance for showing their content, so narrow ranges can still be shown. The default of 0 switches exactly at the breakpoints.

### Switch delay

Optionally wait before switching to the content of other breakpoint sets. Content only switches once the width stayed in the range of the other sets for the delay, in milliseconds. When the width changes back within the delay, nothing switches. This prevents content from switching back and forth, and reloading, while the window is resized or a side panel opens. The content on page load is shown right away. The Active set attribute, the On change action, the active classes and the `data-breakpoint` attribute follow the shown content. The default of 0 switches right away.

### Switch transition

Optionally let content fade in when it switches. With **Fade**, the content that appears after a switch fades in, like when the window is resized. The content on page load is shown right away, without fading. Content that is removed disappears right away. The fade is left out when the user has turned on reduced motion in the operating system. Change the duration and easing with CSS custom properties, see Styling. The default **None** switches without a transition.

### Breakpoint sets

Add a breakpoint set for each range of widths that shows its own content. Each set has these properties:

-   **Name** An optional name for the set, like `'Mobile'`. The name is passed to the On change action, set as the `data-breakpoint` attribute of the widget while the set is shown (see Styling), and shown in Studio Pro. Studio Pro warns when two sets have the same name. When more than one set is shown, the names are separated by commas in the On change action and the Active set attribute, but by spaces in the `data-breakpoint` attribute, so CSS can match one of them with the `~=` selector. Use names without commas or spaces, so the lists can be split again.
-   **Range** The widths at which the content is shown. Pick a preset that follows the device sizes or the layout grid of Atlas UI, or Custom to set the minimum and maximum width yourself. Studio Pro shows the widths of each preset. The device presets match the Atlas helper classes like `hide-phone`:
    -   **Phone** below 768px
    -   **Tablet** from 768px up to 992px
    -   **Desktop** from 992px
    -   **Phone and tablet** below 992px
    -   **Tablet and desktop** from 768px

    The grid presets match the column tiers of the Atlas layout grid, like `col-sm` and `col-xl`. The medium tier equals Tablet, and the tiers from medium and from large equal Tablet and desktop and Desktop.

    -   **Extra small** below 576px
    -   **Small** from 576px up to 768px
    -   **Large** from 992px up to 1200px
    -   **Extra large** from 1200px
    -   **Small and up** from 576px
-   **Minimum width** Only for the Custom range. The width from which the content is shown, in the _Unit_ of the widget, like `768` or `37.5`. The minimum width is inclusive. Leave empty for no minimum.
-   **Maximum width** Only for the Custom range. The width from which the content is no longer shown, in the _Unit_ of the widget. The maximum width is exclusive, so adjacent sets like 0–768 and 768–992 never match the same width. Leave empty for no maximum.
-   **Active class** Optional class names that the widget has while the set is shown, like `'layout-mobile'`. See Styling.
-   **Content** The widgets shown when the width is between the minimum and maximum width.

The widths are expressions, so they can be dynamic. A set whose widths are still being evaluated is not shown until they are known, while the other sets are already shown. In First matching mode the widget waits when such a set comes before the first matching set, as it could turn out to be the first match. The fallback content is only shown once all widths are known, so it does not flash before a set that turns out to match. Once all widths are known, the shown content stays shown while a width is evaluated again, like after its object changed, so the content is not reloaded. A set whose widths cannot be evaluated, like when they use an attribute while there is no object, is not shown at any width, instead of being treated as having no minimum or maximum.

When a set stays visible while the width changes, its content is kept as it is. When a set stops matching, its content is removed or hidden, see Inactive content.

### Fallback content

Optionally set the widgets that are shown when no breakpoint set matches the width. Set the _Fallback class_ to add class names to the widget while the fallback content is shown.

### Empty content

When the shown breakpoint sets or the fallback content have no widgets, the widget is not rendered, so it takes no space and adds no spacing to the page. In the Hide modes of _Inactive content_ the widget is hidden instead, so hidden content keeps its state.

In Parent element mode the widget is hidden instead, as it needs its element to find the measured parent. In Container mode the widget must stay on the page to measure its width. It then stays as an element without height, with the **widget-breakpoint-content-empty** class. Use this class to remove spacing, like margins, while the widget is empty. In a flex or grid layout with a gap, the empty element still adds a gap; see the FAQ.

### Keyboard focus

When the content that has focus is removed or hidden because other content is shown, like when the window is resized or the page is zoomed, focus moves to the first focusable element of the shown content, such as a button, link or input. Keyboard and screen reader users then keep their place in the widget, instead of starting over at the top of the page. When focus moved elsewhere already, or the shown content has nothing to focus, focus is left as it is. Content that loads its data after the switch, like a list view, is not yet focusable at that moment.

### Visibility

Set the visibility of the widget like any other widget.

### Events: Active set attribute

Optionally set an attribute that the widget keeps up to date with the shown breakpoint set. Other widgets can then use the attribute, like for conditional visibility, without an On change action. The value depends on the attribute type:

-   **String** The names of the shown sets, separated by commas. In First matching mode this is the name of the shown set. Empty when the fallback content is shown.
-   **Integer** or **Long** The position of the first shown set in the list, starting at 1, or 0 when the fallback content is shown.
-   **Enumeration** The name of the first shown set. Give the sets names that equal the keys of the enumeration values, like `'Mobile'` for a key Mobile. When the name is not a key, or the fallback content is shown, the attribute is emptied and a warning is logged in the browser console.

The attribute is set once the names and widths of all sets are known, and only when its value changes, so the object is not changed without need. It is set before the On change action runs, so the action can use the new value. The widget does not set read-only attributes, like in a data view that is not editable. As the widget keeps the attribute up to date, do not change the attribute in other places.

### Events: On change

Optionally set an action that runs when the matching breakpoint sets change, for example to store the current layout in an attribute or to close a sidebar when the layout switches to mobile. The action also runs once when the widget is first shown, so the app always knows which set is shown. Set _Run on first show_ to false to only run the action when the shown sets change, like when it should only react to the user resizing the window. The Active set attribute is set on first show either way. The action receives these variables:

-   **Position** The position of the first matching set in the list, starting at 1, or 0 when the fallback content is shown.
-   **Name** The name of the first matching set, or empty when the fallback content is shown.
-   **Names** The names of all matching sets, separated by commas. Use this in All matching mode, where more than one set can be shown.

When the action cannot run at the moment of the change, like while the data it needs is still loading, or while the action from the previous change is still running, it runs as soon as it can, for the latest change only. The action waits until the names and widths of all sets are known, so it does not run for content that is only shown while other sets are loading.

The action only runs when other sets are shown, not when the name of a shown set changes, like when its Name is a dynamic expression. The Active set attribute does follow the new name, so use that attribute when the current name matters, or give the sets fixed names.

## Usage

Follow these steps to add the widget to your Mendix project:

1. Download the Widget from the Mendix Marketplace in Studio Pro.
2. Insert the Widget in a page.
3. Add one or more breakpoint sets and place widgets in the content of each set. Pick a Range preset for the Atlas UI device sizes or grid tiers, or use Custom widths. The breakpoints of Atlas UI are 576px, 768px, 992px and 1200px, or set _Preset widths_ to Theme to use the breakpoints of your theme.
4. Run the app and resize the browser window.

In Studio Pro the content of all breakpoint sets is shown below each other, captioned with the range of each set. The caption of the fallback content lists the widths at which it is shown. The widget itself is captioned with the measured width and the number of sets, like _Breakpoint Content (Container, 3 sets)_, to tell widgets apart on a page.

To see the page as it looks at the widths of one set, set the _Preview set_ in the Studio Pro group to the position of that set in the list, starting at 1. Design mode then only shows the content of that set. The default of 0 shows all sets and the fallback content. The setting has no effect in the running app, and Structure mode always shows all sets, so the content of every set stays editable there.

Studio Pro checks the configuration and reports when:

-   a set has a maximum width that is not larger than its minimum width;
-   a set is never shown in First matching mode, because the sets before it already match all its widths;
-   a set has no content and no other effect;
-   fallback content is set, but the sets match all widths;
-   two sets have the same name;
-   a fixed parent selector is empty, has an unclosed bracket or quote, has a comma or combinator without a selector next to it, or looks like a class name without its dot;
-   the switch tolerance or switch delay is negative;
-   the preview set is not the position of a set.

Only fixed widths, names, selectors, tolerances and delays can be checked. Studio Pro has no page to test the parent selector against, so it can only find mistakes in its text, as other expressions cannot be evaluated in Studio Pro.

## Styling

The widget can be styled through CSS in your project's theme styles.

-   **widget-breakpoint-content** defines the widget's wrapper element.
-   **widget-breakpoint-content-viewport** is added to the wrapper element when it measures the viewport.
-   **widget-breakpoint-content-container** is added to the wrapper element when it measures its own width.
-   **widget-breakpoint-content-parent** is added to the wrapper element when it measures an element around it.
-   **widget-breakpoint-content-empty** is added to the wrapper element in Container mode while the shown content has no widgets. See Empty content.
-   **widget-breakpoint-content-set** wraps the content of each set and of the fallback content in the Hide modes, or with the Fade transition. The wrapper does not take part in the layout (`display: contents`), so the content is laid out as in Remove mode.
-   **widget-breakpoint-content-set-enter** is added to the wrapper of content that appeared with the last switch, with the Fade transition. Its child elements fade in.

The _Name_ of each shown breakpoint set is set as the `data-breakpoint` attribute of the wrapper element, so you can style per breakpoint without configuring classes:

```
.widget-breakpoint-content[data-breakpoint="Mobile"] .card { padding: 8px; }
```

In All matching mode more than one set can be shown, and their names are separated by spaces. Use the `~=` selector to match one of them, like `[data-breakpoint~="Mobile"]`. This only works for names without spaces. Sets without a name are left out, and the attribute is not set while the fallback content is shown; use the _Fallback class_ for that.

The _Active class_ of each shown breakpoint set is added to the wrapper element, or the _Fallback class_ when no set matches. Use these classes to style the surroundings of the content per breakpoint, for example `.layout-mobile .card { padding: 8px; }`. The classes are added once the matching sets are known.

In Container mode, avoid active classes that change the width of the widget itself, like margins or a fixed width. The widget would then measure a new width, which can match another set again.

The widget does not add any styling of its own to the content, other than the Fade transition. These CSS custom properties control the sizing of the widget in Container mode, when it is placed in a flex layout, and the Fade transition:

```
// Flex sizing in Container mode. Default: 1 1 0%, which takes the space left by the other widgets in a flex row
--widget-breakpoint-content-container-flex

// Duration of the Fade transition. Default: 300ms
--widget-breakpoint-content-transition-duration

// Easing of the Fade transition. Default: ease-out
--widget-breakpoint-content-transition-easing
```

Keep a flex basis that does not depend on the content, like `0%` or a fixed width. With `auto`, the widget width follows its content, which can make the content switch between sets.

With _Expose width_ on, the widget sets two CSS custom properties on its element, which the content inherits:

```
// Measured width in pixels, like 734px
--widget-breakpoint-content-width

// Measured width as a number, like 734, to use in calculations with other units
--widget-breakpoint-content-width-value
```

For example, scale a title with the width:

```css
.my-title {
    font-size: clamp(1rem, calc(var(--widget-breakpoint-content-width) * 0.04), 2rem);
}
```

Do not set the width of the widget itself, or of the measured element, from these properties, as that changes the measured width again. CSS container queries offer a similar result without the widget: `container-type: inline-size` on an element makes its width available as `cqw` units. That however changes the layout of the element, as its width no longer follows its content.

## FAQ

### My theme uses other breakpoints than Atlas UI. Can I use the presets?

Yes. By default the Range presets use the Atlas UI breakpoints of 576px, 768px, 992px and 1200px. Set _Preset widths_ to Theme to use the breakpoints of your theme instead. The widget reads them from the `--screen-sm`, `--screen-md`, `--screen-lg` and `--screen-xl` CSS custom properties.

Atlas UI sets these custom properties from the `$screen-*` Sass variables. Define those variables in `theme/web/exclusion-variables.scss`, because Atlas Core loads that file before it defines its own breakpoints:

```scss
$screen-md: 800px;
$screen-lg: 1024px;
```

Atlas Core then uses your values for the `--screen-*` custom properties, and for the variables it calculates from them, like `$screen-sm-max`. Do not define them in `custom-variables.scss`: Atlas Core loads that file after it has set the custom properties, so `--screen-md` keeps the Atlas UI default.

Alternatively, use the Custom range with the widths of your theme.

### Why does the content flicker between two breakpoint sets in Container mode?

In Container mode the widget measures its own width. When its width depends on the content, like in an inline or shrinking flex layout, showing other content changes the width, which can match another set again. Make sure the widget gets its width from its parent. By default the widget fills its parent in common layouts and takes the remaining space in a flex row. When the widget is placed in an inline layout, or its flex sizing is overridden with a basis of `auto`, its width follows its content again. In those layouts, use Parent element mode to measure an element whose width does not depend on the widget. When the width only changes a little with the content, like by the width of a scroll bar, a Switch tolerance larger than that change stops the flicker. A Switch delay limits how often the content switches, but does not fix the cause.

### Why is there extra space where the empty widget is in Container mode?

In Container mode the widget measures its own width, so it stays on the page while the shown content has no widgets, see Empty content. The empty element has no height, but in a flex or grid layout with a `gap` it is still an item, so the layout adds a gap next to it. In a flex row it also keeps taking the remaining width, so that its width does not depend on its content.

Use Parent element mode to avoid this. The widget is then hidden while it is empty and takes no part in the layout, because it measures an element around it instead. When the widget fills that element, like a layout grid column, the widths are the same as in Container mode. Alternatively, cancel the gap with a negative margin on the empty widget, using the gap of your layout:

```css
.my-column > .widget-breakpoint-content-empty {
    margin-top: calc(-1 * var(--my-column-gap));
}
```

Do not hide the empty widget with `display: none`. Its width is then 0, so the sets for the smallest widths would match.

### Why does the On change action receive empty values?

In Mendix versions before 11.17.0, action variables are empty when the widget is placed inside a snippet. This is an issue in Mendix that is fixed in 11.17.0. Upgrade to Mendix 11.17.0 or newer, or place the widget directly on the page.

### Can I get support for this widget?

E-mergo provides paid support through standard support contracts. For other scenarios, you can post your bugs or questions in the widget's GitHub repository.

### Can you add feature X?

Requests for additional features can be posted in the widget's GitHub repository. Depending on your own code samples and the availability of E-mergo developers your request may be considered and included.

## Changelog

#### 1.0.0 - Unreleased - Mendix 11.6.0

-   Initial release.
