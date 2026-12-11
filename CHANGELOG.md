# Changelog

## 2.8.3

### Fixed: the disabled primary button in dark mode

A disabled primary button kept the light-mode `bg-primary-300` fill (`#8FB2FB`) in dark mode. On the dark page that
fill is brighter than the enabled blue-600 (8.3:1 against the page, against 2.8:1), so the disabled button looked
like the main action, and its white label read at 2.1:1.

In dark mode only:

-   `bg-primary-300` is the dark primary tint (`#213868`, the same as dark `primary-200`).
-   A new text colour, `text-on-primary-disabled`, is the disabled label: blue text at 60% (`#6381C0`) in dark mode,
    white in light mode.
-   `Button` (`actionType="primary"`) uses it for the disabled label and icon. `ButtonDropdown`'s primary trigger
    uses it for its disabled label and chevron, and its disabled border is transparent so it doesn't draw a blue
    edge around the dark fill.

Light mode doesn't change: `bg-primary-300` is still `#8FB2FB` and the label is still white. Consumers that use
`bg-primary-300` themselves get the dark tint in dark mode too.

## 2.8.2

### Changed: `@vitejs/plugin-react` is a dev dependency

It was listed under `dependencies`, so every app that installed Plenum also installed it, even though only
Plenum's own test setup (`vitest.config.js`) uses it. Apps on vite 6 or later saw an "incorrect peer dependency
vite@^4 || ^5" warning and kept an unused old plugin in their tree. It's now under `devDependencies`. Nothing in
the published package uses it, so no component changes.

## 2.8.1

### Fixed: the `primary` Loader's track in dark mode

The ring behind the moving arc was `border-transparent-black-20`, which stays black in dark mode and can't be seen on
the dark page. It now uses `rgb(var(--plenum-tint, 0 0 0) / 0.2)`: the same black at 20% in light mode (no visible change),
white at 20% in dark mode. The class has the same specificity as before, so the arc and any colours a consumer passes
in `className` still win. The `black` and `white` variants don't change.

## 2.8.0

### Added: dark mode (PROD-3553)

Set `data-mode="dark"` on `<html>` and every Plenum component, and every class from the preset, switches to
dark colours that meet WCAG AA. Without the attribute nothing changes: every class keeps its 2.7.0 colour.

-   **Colours are CSS variables.** White, the greys (`gray-*`, `neutral-*`), `warm-*`, the black hover
    tints (`transparent-black-03` to `-10`) and the status tints (`50` to `200` of red, error, orange,
    warning, yellow, amber, green, success, teal, cyan, lightBlue, blue, pink, rose and secondary) read
    `--plenum-*` variables. Their light values are the 2.7.0 values.
-   **Each kind of class follows the mode its own way**, because one colour can't do every job in dark mode:
    -   `text-white` stays white, since it sits on blue, red and avatar colours.
    -   Status text (`600` to `900`) uses the hue's light shades. Blue text (`text-primary-*`) uses
        `#8FB2FB`. `text-transparent-black-*` becomes white at the same strength.
    -   `bg-gray-400` to `bg-gray-950` stay dark surfaces (tooltips, avatars), so white text on them still
        reads.
    -   Blue lines (`border-`, `ring-`, `outline-`, `divide-primary-*`) use `#5C8DF8`, so focus clears 3:1.
        `bg-primary-*` doesn't change, so the primary button stays blue-600.
-   **Raised layers.** `[role="dialog"]`, `[role="menu"]`, `[role="listbox"]` and the new `surface-raised`
    class are one step lighter than the page. The `Dropdown` and `DropdownWithMultiSelect` panels use
    `surface-raised`.
-   **A `dark:` variant** on `data-mode="dark"`, for colours a consumer sets by hand.
-   Form inputs (the forms plugin gives them a fixed white), `color-scheme` and the page background follow
    the mode.
-   Storybook has a Light / Dark switch in the toolbar.
-   `tests/tailwind.preset.test.js` checks that the light values are unchanged and that the dark pairings
    meet AA.

### Changed

-   `DropdownWithMultiSelect`: the option hover is `transparent-black-03` instead of an arbitrary `rgba`,
    so it follows the mode.

## 2.7.0

### Changed: the primary colour is blue (PROD-2966)

The primary colour changes from purple to blue-600 (`#1A56DB`). This is a visible change for every
consumer.

-   **Primary buttons** (`Button`, `Capsule`, `ButtonDropdown`): fill `primary-600`, hover
    `primary-700`, pressed `primary-800`, disabled `primary-300`. The loader spinner is `primary-600`.
-   **Secondary buttons**: `primary-50` fill, `primary-400` border, `primary-700` text, `primary-100`
    hover.
-   **Checked and selected states** (`Checkbox`, `Radio`, `ToggleSwitch`, `ComboBox` options):
    `primary-600`.
-   **Focus**: blue-600 everywhere. Rings are `primary-600` (`Radio` was `purple-500`), and text
    inputs, selects and comboboxes focus with a `primary-600` border. `TextArea` now focuses with a
    single border and no ring, like the other inputs.
-   `Badge` with `color="primary"` is blue. `color="secondary"` stays violet.

### Added: `primary-*` as CSS variables, and a Tailwind preset (PROD-2967)

-   `primary-50` to `primary-950` are now CSS variables (`--primary-*`) in `dist/tailwind.css`, and
    components use `primary-*` instead of raw `purple-*` and `violet-*` classes. `primary-50` was a
    grey and `primary-950` didn't exist.
-   The theme now lives in `tailwind.preset.js`, exported as `@agility/plenum-ui/tailwind.preset`, so
    a consumer's own classes match Plenum's. See "Colours" in the README.

### Fixed: `blue-300`

`blue-300` was `#8FB2`, which browsers read as a nearly transparent green. It is now `#8FB2FB`.

## 2.6.3

### Fixed: `TextArea` placeholder colour

`TextArea` set no placeholder colour on an enabled field, so the placeholder took the typed-text
colour and looked like real content. It is now `gray-500`, matching `TextInput`, with or without a
label. Disabled fields still show the placeholder in `gray-300`.

## 2.6.2

### Fixed: disabled text fields look disabled

`TextInput` (and `InputField`), `TextArea` and `Combobox` had no disabled styling on the field
itself, so the placeholder, value and helper message looked the same as an enabled field. Only the
label dimmed.

-   **Field:** when disabled, the value is `gray-400`, the placeholder is `gray-300`, and the cursor
    is `not-allowed`.
-   **Helper message:** `gray-400` when disabled. This takes priority over the red error colour.

`Select`, `Checkbox` and `Radio` already dim the whole control with `opacity-50` and are unchanged.

## 2.6.1

### Changed: focus rings are 1px

Keyboard focus rings were 2px wide with a 2px white offset (`ring-2 ring-offset-2`), which read as a
thick double outline. They are now 1px. This applies to `Button` (both the `<button>` and `asLink`
variants), both halves of `ButtonDropdown`, `Capsule`, `ToggleSwitch`, `Checkbox`, `Radio` and
`Badge`. Rings still show for keyboard focus (`focus-visible`) only.

-   **Outlined buttons** (secondary, alternative, danger-secondary), checkboxes, radios, toggles and
    badges: a 1px ring directly on the edge, with no offset.
-   **Filled buttons** (`Button` primary / danger / warning, `Capsule` primary / danger, and the
    primary `ButtonDropdown` trigger): a 1px ring with a 1px white offset. Without the gap, a purple
    or red ring against a fill of the same colour would be invisible (WCAG 2.4.7).

Text inputs and select triggers are unchanged: they already focus with a single 1px violet-700 border.

## 2.6.0

**Visual change for every form.** Single-line inputs are now 2px shorter, and focus styles are
thinner and consistent. Check forms that set their own input heights or focus styles.

### Changed: single-line controls are 36px, matching Button

Inputs had no fixed height. `py-2` + `leading-5` + a 1px border made them 38px, while the default
`Button` is `h-9` (36px), so an input next to a button sat 2px taller. The height also changed
depending on whether `@tailwindcss/forms` was loaded and in which order: 22–24px without it, and
42px when a consumer's forms styles loaded after plenum's.

These are now a fixed `h-9` (36px) with `py-0` and the text vertically centred, whatever CSS is loaded:

| Control | Before | After |
| --- | --- | --- |
| `InputField` (and so `TextInput`, including `date` / `datetime-local`) | 38px | 36px |
| `FormInputWithAddons`, `AnimatedLabelInput`, `AnimatedFormInputWithAddons` | 38px | 36px |
| `NestedInputButton` (the add-on button inside the above) | 38px | 36px |
| `TextInputSelect`: input and native `<select>` segment | 38px | 36px |
| `Select`: the bordered wrapper (the input fills it with `h-full`) | 38px | 36px |
| `Combobox` input and chevron | 38px | 36px |
| `DropdownWithMultiSelect` trigger | 38px | 36px |

Add-on segments and nested buttons now match the input, so each combined control is one flush 36px
row. The floating labels in `AnimatedLabelInput` / `AnimatedFormInputWithAddons` moved from
`top-[9px]` to `top-[8px]` to stay centred. `Button`, `ButtonDropdown`, `TextArea` and
`AnimatedLabelTextArea` are unchanged.

`InputField` still appends your `className` after its own classes. If you forced a height (for
example `h-9`) you can remove it now. If you pass vertical padding such as `py-2`, remove it; the
height is fixed, so the padding only shrinks the text area.

### Changed: text inputs and select triggers focus with a single 1px violet-700 border

-   **Text inputs** (`InputField`, `TextInput`, `FormInputWithAddons`, the animated-label inputs,
    `TextInputSelect`, `Combobox`) previously showed about 2px on focus: a 1px violet border plus
    `@tailwindcss/forms`' 1px blue ring. `InputField` already had `focus:ring-0`, but it has the same
    specificity as the forms rule, so it lost whenever the consumer's forms styles loaded after
    plenum's. Focus is now only the 1px `violet-700` border. The ring is removed with
    `focus:!ring-0` and the browser outline with `focus:outline-none`, so this holds with or without
    `@tailwindcss/forms` and regardless of stylesheet order.
-   **`Select`** used a deliberate 2px (`focus-within:border-primary-800 focus-within:ring-1`). It
    now uses the same single 1px `violet-700` border, with `focus-within:ring-0`.
-   **`TextInputSelect`'s `<select>`**, **`Combobox`** and **`NestedInputButton`** used
    `focus:ring-1 focus:ring-purple-500` plus a purple border. They now use the same 1px `violet-700`
    border. `NestedInputButton` and the `DropdownWithMultiSelect` trigger show it for keyboard focus
    only (`focus-visible`).
-   **Error and readonly states keep their red / gray border on focus.** Previously `Select` and
    `Combobox` in error turned purple on focus. `TextInput` and `TextInputSelect` now also set
    `aria-invalid="true"` on the input when `isError` is set.

### Changed: button and toggle focus rings show for keyboard focus only

`Button` (both the `<button>` and `asLink` variants), both halves of `ButtonDropdown`, `Capsule` and
`ToggleSwitch` applied their 2px purple ring on `focus`, `focus-within` and `active`, so it also
appeared on mouse click. The ring is now `focus-visible` only: it shows for keyboard focus (WCAG
2.4.7) but not after a click. `Checkbox` and `Radio` do the same: the forms plugin's `:focus` ring is
zeroed, and a 2px ring shows on `focus-visible`. This also removes some malformed class strings in
the `asLink` danger/warning and `Capsule` danger variants.

### Added

-   Story **Design System / molecules / inputs / Form Control States**: every control in default,
    error and disabled states, keyboard and mouse focus (choose the control in Controls), and an
    input next to a default `Button` in one row.

## 2.5.6

### Fixed — Select no longer opens on focus

**Select no longer opens on focus; opens on click or keyboard activation only.**

Previously `Select` (Headless UI `Combobox` with `immediate`) popped its options open the
moment its input received focus. Tabbing through a form opened every `Select` in turn, and
any consumer that programmatically focused the first field on load opened the dropdown on
page load.

The options now open only on an explicit user action:

-   a pointer click anywhere on the field (the display input or the chevron), or
-   Enter, Space, ArrowDown, ArrowUp or Alt+ArrowDown while the input is focused.

They do **not** open when focus arrives via Tab / Shift+Tab or via `element.focus()` from
code, matching a native `<select>`.

Markup note: the field wrapper is now the Headless `ComboboxButton` rendered as a `<div>`
(carrying Headless's `aria-haspopup` / `aria-expanded` / `aria-controls` / `tabindex="-1"`
attributes), and the chevron is now a visual-only `<span>` rather than a `<button>`. The
`role="combobox"` input, its `readOnly` state, `displayValue`, `onFocus` / `onBlur`
passthrough, `isDisabled`, `isError` and the public `ISelectProps` interface are unchanged.

## 2.5.2

### Changed — Typography class merging (Paragraph, Label, Heading)

**Consumer `className` conflicts now win deterministically.** `Paragraph`, `Label`, and
`Heading` now run their class list through [`tailwind-merge`](https://github.com/dcastil/tailwind-merge)
(via a new shared `cn` helper in `utils/cn.ts`), with your `className` merged last.
Previously the winner of a conflict (e.g. `className="text-gray-100"` against the
default `text-gray-900`) depended on stylesheet order — effectively alphabetical — so
some overrides silently lost. Now a consumer class that targets the same CSS property
as a default always replaces it; no `!text-*` workarounds needed. Non-conflicting
classes are unaffected.

### Fixed — Heading default color

`Heading`'s default class string contained `gray-900` (missing the `text-` prefix),
which was a dead class — headings actually inherited their color from the surrounding
context. It is now `text-gray-900`. **This is a visual change** for any consumer who
relied on `Heading` inheriting a non-gray-900 color from its parent; pass an explicit
text color via `className` to restore the previous appearance (it now reliably wins,
per the change above).

## 2.5.0

### Changed — Button / ButtonDropdown minimum widths

**`Button` now has a `min-w-[150px]` floor — but only for labeled buttons at the default size.**

The floor applies when **both** are true:

-   the button has a non-empty `label` (icon-only buttons are exempt), and
-   no explicit `size="xs"` or `size="sm"` is passed. Passing `size="xs"`/`size="sm"` is
    treated as a deliberate compaction and opts out of the floor. Omitting `size` (which
    still resolves to the `sm` visual style) or passing `md`/`lg`/`xl` keeps the floor.

**`ButtonDropdown` now has a 150px minimum _total_ width** (button portion + divider +
trigger, previously an unreleased 114px floor on the button portion alone). The floor
lives on the wrapper; the button portion `grow`s to fill it. `IButtonDropdownProps`
gains a wrapper-level `className` prop (merged last).

**Class conflicts now resolve in favour of consumer classes.** Both components run
their final class list through [`tailwind-merge`](https://github.com/dcastil/tailwind-merge)
(new dependency), with your `className` merged last. No `!important` is used for the
new widths.

### Migration / override recipes

Audit call sites for anything that must stay narrower than 150px:

-   **Icon-only `Button`** (`label=""` + icon, `w-[30px]`, `w-7`, etc.): no change needed —
    the floor never applies without a label.
-   **Compact toolbar `Button`s** that already pass `size="sm"`/`size="xs"`: no change
    needed — explicit small sizes are exempt.
-   **Any other `Button` that must be narrower**: pass `className="min-w-0"` (or any
    `min-w-*` of your choosing) — consumer `min-w-*`/`max-w-*` always wins over the
    default via tailwind-merge.
-   **`ButtonDropdown` that must be narrower than 150px total**: pass the new wrapper
    prop `className="min-w-0"`. Existing `button.className` values such as
    `"max-w-[122px]"` continue to cap the button portion and now reliably win over the
    internal defaults (they are merged after them). Recommended compact recipe:

    ```tsx
    <ButtonDropdown
        className="min-w-0"
        button={{ label: "New Page", size: "sm", className: "max-w-[122px]" }}
        dropDown={...}
    />
    ```

### Notes

-   Without a wrapper `min-w-0`, a `button.className` max-width caps the button portion
    but the control still reserves 150px total — pass both when space is tight.
-   The `asLink` render branch gets the same conditional floor and tailwind-merge
    behaviour as the `<button>` branch.
