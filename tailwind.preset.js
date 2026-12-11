/**
 * The Plenum Tailwind preset: every colour, font and size Plenum's components use.
 * Load it from a consumer's tailwind config with `presets: [require("@agility/plenum-ui/tailwind.preset")]`
 * so the consumer's classes match Plenum's.
 */
const plugin = require("tailwindcss/plugin");

// The primary colour. Components use primary-* for anything that means "primary", never a palette
// name such as blue-* or purple-*, so changing the primary is an edit to these values only.
// Each step is a CSS variable of RGB channels, so opacity modifiers (bg-primary-600/50) still work.
const primary = {
	50: "#EEF4FF",
	100: "#D9E6FE",
	200: "#BCD2FD",
	300: "#8FB2FB",
	400: "#5C8DF8",
	500: "#2C6AF2",
	600: "#1A56DB",
	700: "#1544AE",
	800: "#153A8B",
	900: "#16336E",
	950: "#122A5C"
};

const toChannels = (hex) => {
	const h = hex.replace("#", "");
	return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(" ");
};

const primaryColours = Object.fromEntries(
	Object.keys(primary).map((step) => [`primary-${step}`, `rgb(var(--primary-${step}) / <alpha-value>)`])
);

const primaryVariables = plugin(({ addBase }) => {
	addBase({
		":root": Object.fromEntries(
			Object.entries(primary).map(([step, hex]) => [`--primary-${step}`, toChannels(hex)])
		)
	});
});

// ---------------------------------------------------------------------------------------------------------------
// Dark mode (PROD-3553). Everything here is driven by `data-mode="dark"` on <html>; without it every class keeps the
// exact colour it had in 2.7.0, so consumers that never set it see no change.
//
// One colour can't do every job in dark mode, so each kind of class reads its own CSS variable:
// - the shared base (backgrounds, borders, everything else): white, the greys, warm, the hover tints and the
//   status tints flip to dark values;
// - text: text-white stays white (it sits on blue, red and avatar colours), status text uses the hue's light
//   shades, blue text uses blue-300, and text-transparent-black-* becomes white at the same strength;
// - backgrounds: the darker greys (bg-gray-400 to 950: tooltips, avatars, dark toasts) stay dark surfaces;
// - lines (border, ring, outline, divide): blue lines use blue-400, so focus clears 3:1 on the dark surface.
// Floating layers ([role=dialog], [role=menu], [role=listbox] and .surface-raised) are one step lighter.
// Every pairing meets WCAG AA; tailwind.preset.test.js checks the numbers.
// ---------------------------------------------------------------------------------------------------------------

/** The dark page surface; status tints are mixed over it. */
const DARK_SURFACE = "#18191C";

/** Today's neutral colours (2.7.0), which stay the light values. gray-800 and gray-950 were Tailwind's defaults. */
const neutralLight = {
	white: "#FFFFFF",
	"gray-50": "#F9FAFB",
	"gray-100": "#F3F4F6",
	"gray-200": "#E5E7EB",
	"gray-300": "#D1D5DB",
	"gray-400": "#9CA3AF",
	"gray-500": "#6B7280",
	"gray-600": "#4B5563",
	"gray-700": "#374151",
	"gray-800": "#1F2937",
	"gray-900": "#111827",
	"gray-950": "#030712",
	"neutral-50": "#F7F7F7",
	"neutral-100": "#F2F2F2",
	"neutral-200": "#E5E7EB",
	"neutral-300": "#D1D5DB",
	"neutral-400": "#9CA3aF",
	"neutral-500": "#6B7280",
	"neutral-600": "#4B5563",
	"neutral-700": "#374151",
	"neutral-800": "#1F2937",
	"neutral-900": "#111827",
	"neutral-950": "#030712",
	"warm-25": "#FDFCFA",
	"warm-50": "#FAF9F7",
	"warm-100": "#F5F4F1",
	"warm-200": "#EFEDE8",
	"warm-300": "#E5E2DB"
};

/** The dark greys: surfaces at the light end of the scale, text at the dark end. */
const greyDark = {
	50: "#1F2023",
	100: "#26272B",
	200: "#303237", // dividers
	300: "#70747C", // control borders, 3:1 or more
	400: "#8B9099", // placeholders and icons, 4.5:1 or more
	500: "#A3A8B1", // secondary text
	600: "#B9BDC5",
	700: "#CDD0D6",
	800: "#E1E3E7",
	900: "#EEF0F2", // main text
	950: "#F7F8F9"
};

const neutralDark = {
	white: DARK_SURFACE,
	...Object.fromEntries(
		Object.entries(greyDark).flatMap(([step, hex]) => [
			[`gray-${step}`, hex],
			[`neutral-${step}`, hex]
		])
	),
	"warm-25": "#1D1E21", // panels
	"warm-50": "#202124",
	"warm-100": "#121315", // the shell (header, main nav), darkest
	"warm-200": "#2A2B2F",
	"warm-300": "#35373B"
};

/** bg-gray-400 to bg-gray-950 are dark surfaces (tooltips, avatars, toasts) carrying white text: they stay dark. */
const darkSurfaceBackgrounds = {
	400: "#5A5E66",
	500: "#52565D",
	600: "#4A4D54",
	700: "#3F4248",
	800: "#35373D",
	900: "#2E3036",
	950: "#26282C"
};

/** Floating layers (dialogs, menus, list boxes, .surface-raised): one step lighter than the page. */
const raisedDark = {
	white: "#23252A",
	"gray-50": "#292B30",
	"gray-100": "#2E3036",
	"gray-200": "#3A3C42", // dividers still show on the lighter surface
	"gray-300": "#7E828A", // control borders, 3:1 or more on the raised greys
	"gray-400": "#989DA6" // placeholders and icons, 4.5:1 or more on the raised greys
};

/** The hues whose tints (50-200) and text shades (600-900) change in dark mode. */
const STATUS_HUES = [
	"secondary",
	"success",
	"orange",
	"warning",
	"red",
	"error",
	"yellow",
	"amber",
	"green",
	"teal",
	"cyan",
	"lightBlue",
	"blue",
	"pink",
	"rose"
];
/** A tint is the hue's 500 at this strength over the dark surface. */
const TINT_STRENGTH = { 50: 0.12, 100: 0.18, 200: 0.26 };
/** A text shade becomes the hue's light shade. */
const TEXT_SHADE = { 600: 300, 700: 300, 800: 200, 900: 100 };

/** Blue text and blue lines in dark mode: blue-300 for text (6.7:1 or more), blue-400 for lines and focus. */
const PRIMARY_TEXT_DARK = "#8FB2FB";
const PRIMARY_LINE_DARK = "#5C8DF8";
/** The primary's tints in dark mode (selected rows, chips). */
const primaryTintsDark = { 50: "#172138", 100: "#1B2A4A", 200: "#213868" };
/** The disabled primary button in dark mode: the primary-200 tint, with blue text at 60% over it. */
const PRIMARY_DISABLED_FILL_DARK = primaryTintsDark[200];
const PRIMARY_DISABLED_LABEL_DARK = "#6381C0";

const mix = (hex, overHex, strength) => {
	const a = hex.replace("#", "");
	const b = overHex.replace("#", "");
	const channel = (i) =>
		Math.round(parseInt(a.slice(i, i + 2), 16) * strength + parseInt(b.slice(i, i + 2), 16) * (1 - strength));
	return (
		"#" +
		[0, 2, 4]
			.map((i) => channel(i).toString(16).padStart(2, "0"))
			.join("")
			.toUpperCase()
	);
};

const variable = (name) => `rgb(var(--plenum-${name}) / <alpha-value>)`;

/**
 * Builds the themed colours from the palette: the class values that read variables, and the light (:root) and
 * dark ([data-mode="dark"]) values of those variables.
 */
function buildTheme(palette) {
	const colors = {};
	const textColor = {};
	const backgroundColor = {};
	const lineColor = {};
	const light = {};
	const dark = {};
	const raised = {};

	// the shared base: white, greys, warm
	for (const [name, hex] of Object.entries(neutralLight)) {
		colors[name] = variable(name);
		light[`--plenum-${name}`] = toChannels(hex);
		dark[`--plenum-${name}`] = toChannels(neutralDark[name]);
	}
	for (const [name, hex] of Object.entries(raisedDark)) raised[`--plenum-${name}`] = toChannels(hex);

	// text-white stays white
	textColor.white = "rgb(255 255 255 / <alpha-value>)";

	// the darker grey backgrounds stay dark surfaces
	for (const family of ["gray", "neutral"]) {
		for (const [step, hex] of Object.entries(darkSurfaceBackgrounds)) {
			const name = `${family}-${step}`;
			backgroundColor[name] = `rgb(var(--plenum-bg-${name}) / <alpha-value>)`;
			light[`--plenum-bg-${name}`] = toChannels(neutralLight[name]);
			dark[`--plenum-bg-${name}`] = toChannels(hex);
		}
	}

	// the black hover tints (transparent-black-03 to -10) become white tints; text in transparent black becomes
	// white at the same strength
	light["--plenum-tint"] = "0 0 0";
	dark["--plenum-tint"] = "255 255 255";
	for (const name of Object.keys(palette).filter((key) => key.startsWith("transparent-black-"))) {
		const strength = Number(name.slice("transparent-black-".length)) / 100;
		textColor[name] = `rgb(var(--plenum-tint) / ${strength})`;
		if (strength <= 0.1) colors[name] = `rgb(var(--plenum-tint) / ${strength})`;
	}

	// status hues: tints flip to dark tints, text shades to light shades
	for (const hue of STATUS_HUES) {
		for (const [step, strength] of Object.entries(TINT_STRENGTH)) {
			const name = `${hue}-${step}`;
			colors[name] = variable(name);
			light[`--plenum-${name}`] = toChannels(palette[name]);
			dark[`--plenum-${name}`] = toChannels(mix(palette[`${hue}-500`], DARK_SURFACE, strength));
		}
		for (const [step, lightStep] of Object.entries(TEXT_SHADE)) {
			const name = `${hue}-${step}`;
			textColor[name] = `rgb(var(--plenum-text-${name}) / <alpha-value>)`;
			light[`--plenum-text-${name}`] = toChannels(palette[name]);
			dark[`--plenum-text-${name}`] = toChannels(palette[`${hue}-${lightStep}`]);
		}
	}

	// the primary: blue text and blue lines; the background keeps --primary-* (the button stays blue-600).
	// The text and line variables are only set in dark mode, so light falls back to --primary-*.
	for (const step of Object.keys(primary).filter((s) => Number(s) >= 300)) {
		textColor[`primary-${step}`] = `rgb(var(--plenum-text-primary, var(--primary-${step})) / <alpha-value>)`;
		lineColor[`primary-${step}`] = `rgb(var(--plenum-line-primary, var(--primary-${step})) / <alpha-value>)`;
	}
	dark["--plenum-text-primary"] = toChannels(PRIMARY_TEXT_DARK);
	dark["--plenum-line-primary"] = toChannels(PRIMARY_LINE_DARK);
	for (const [step, hex] of Object.entries(primaryTintsDark)) dark[`--primary-${step}`] = toChannels(hex);

	// The disabled primary button. bg-primary-300 is its fill; light blue-300 is brighter than the enabled
	// blue-600 on the dark page, so in dark mode the fill is the dark primary-200 tint and the label (the
	// text-on-primary-disabled class) is blue text at 60% over it. Light falls back to blue-300 and white.
	backgroundColor["primary-300"] = `rgb(var(--plenum-bg-primary-300, var(--primary-300)) / <alpha-value>)`;
	dark["--plenum-bg-primary-300"] = toChannels(PRIMARY_DISABLED_FILL_DARK);
	textColor["on-primary-disabled"] = `rgb(var(--plenum-text-on-primary-disabled, 255 255 255) / <alpha-value>)`;
	dark["--plenum-text-on-primary-disabled"] = toChannels(PRIMARY_DISABLED_LABEL_DARK);

	return { colors, textColor, backgroundColor, lineColor, light, dark, raised };
}

/** The palette: every colour class Plenum and its consumers use. Themed colours are replaced by variables below. */
const palette = {
	"neutral-50": "#F7F7F7",
	"neutral-100": "#F2F2F2",
	"neutral-200": "#E5E7EB",
	"neutral-300": "#D1D5DB",
	"neutral-400": "#9CA3aF",
	"neutral-500": "#6B7280",
	"neutral-600": "#4B5563",
	"neutral-700": "#374151",
	"neutral-800": "#1F2937",
	"neutral-900": "#111827",
	"neutral-950": "#030712",

	"warm-25": "#FDFCFA",
	"warm-50": "#FAF9F7",
	"warm-100": "#F5F4F1",
	"warm-200": "#EFEDE8",
	"warm-300": "#E5E2DB",

	// The primary scale is a set of CSS variables, defined above.
	...primaryColours,

	"secondary-50": "#FFFAEA",
	"secondary-100": "#FFF5D4",
	"secondary-200": "#FFEAA9",
	"secondary-300": "#FFE07E",
	"secondary-400": "#FFD553",
	"secondary-500": "#FFCB28",
	"secondary-600": "#F2C126",
	"secondary-700": "#D9AD22",
	"secondary-800": "#BF981E",
	"secondary-900": "#997A18",
	"secondary-950": "#6B5410",

	"success-50": "#ECFDF5",
	"success-100": "#D1FAE5",
	"success-200": "#A7F3D0",
	"success-300": "#6EE7B7",
	"success-400": "#34D399",
	"success-500": "#10B981",
	"success-600": "#059669",
	"success-700": "#047857",
	"success-800": "#065F46",
	"success-900": "#064E3B",

	"orange-50": "#FFF7ED",
	"orange-100": "#FFEDD5",
	"orange-200": "#FED7AA",
	"orange-300": "#FDBA74",
	"orange-400": "#FB923C",
	"orange-500": "#F97316",
	"orange-600": "#EA580C",
	"orange-700": "#C2410C",
	"orange-800": "#9A3412",
	"orange-900": "#7C2D12",

	"warning-50": "#FFF7ED",
	"warning-100": "#FFEDD5",
	"warning-200": "#FED7AA",
	"warning-300": "#FDBA74",
	"warning-400": "#FB923C",
	"warning-500": "#F97316",
	"warning-600": "#EA580C",
	"warning-700": "#C2410C",
	"warning-800": "#9A3412",
	"warning-900": "#7C2D12",

	"red-50": "#FEF2F2",
	"red-100": "#FEE2E2",
	"red-200": "#FECACA",
	"red-300": "#FCA5A5",
	"red-400": "#F87171",
	"red-500": "#EF4444",
	"red-600": "#DC2626",
	"red-700": "#B91C1C",
	"red-800": "#991B1B",
	"red-900": "#7F1D1D",

	"error-50": "#FEF2F2",
	"error-100": "#FEE2E2",
	"error-200": "#FECACA",
	"error-300": "#FCA5A5",
	"error-400": "#F87171",
	"error-500": "#EF4444",
	"error-600": "#DC2626",
	"error-700": "#B91C1C",
	"error-800": "#991B1B",
	"error-900": "#7F1D1D",

	"transparent-white-05": "rgba(255, 255, 255, 0.05)",
	"transparent-white-10": "rgba(255, 255, 255, 0.1)",
	"transparent-white-20": "rgba(255, 255, 255, 0.2)",
	"transparent-white-30": "rgba(255, 255, 255, 0.3)",
	"transparent-white-40": "rgba(255, 255, 255, 0.4)",
	"transparent-white-50": "rgba(255, 255, 255, 0.5)",
	"transparent-white-60": "rgba(255, 255, 255, 0.6)",
	"transparent-white-70": "rgba(255, 255, 255, 0.7)",
	"transparent-white-80": "rgba(255, 255, 255, 0.8)",
	"transparent-white-90": "rgba(255, 255, 255, 0.9)",

	"transparent-black-03": "rgba(0, 0, 0, 0.03)",
	"transparent-black-05": "rgba(0, 0, 0, 0.05)",
	"transparent-black-10": "rgba(0, 0, 0, 0.1)",
	"transparent-black-20": "rgba(0, 0, 0, 0.2)",
	"transparent-black-30": "rgba(0, 0, 0, 0.3)",
	"transparent-black-40": "rgba(0, 0, 0, 0.4)",
	"transparent-black-50": "rgba(0, 0, 0, 0.5)",
	"transparent-black-60": "rgba(0, 0, 0, 0.6)",
	"transparent-black-70": "rgba(0, 0, 0, 0.7)",
	"transparent-black-80": "rgba(0, 0, 0, 0.8)",
	"transparent-black-90": "rgba(0, 0, 0, 0.9)",

	"gray-50": "#F9FAFB",
	"gray-100": "#F3F4F6",
	"gray-200": "#E5E7EB",
	"gray-300": "#D1D5DB",
	"gray-400": "#9CA3AF",
	"gray-500": "#6B7280",
	"gray-600": "#4B5563",
	"gray-700": "#374151",
	"gray-900": "#111827",

	"red-50": "#FEF2F2",
	"red-100": "#FEE2E2",
	"red-200": "#FECACA",
	"red-300": "#FCA5A5",
	"red-400": "#F87171",
	"red-500": "#EF4444",
	"red-600": "#DC2626",
	"red-700": "#B91C1C",
	"red-800": "#991B1B",
	"red-900": "#7F1D1D",

	"orange-50": "#FFF7ED",
	"orange-100": "#FFEDD5",
	"orange-200": "#FED7AA",
	"orange-300": "#FDBA74",
	"orange-400": "#FB923C",
	"orange-500": "#F97316",
	"orange-600": "#EA580C",
	"orange-700": "#C2410C",
	"orange-800": "#9A3412",
	"orange-900": "#7C2D12",

	"yellow-50": "#FFFAEA",
	"yellow-100": "#FFF5D4",
	"yellow-200": "#FFEAA9",
	"yellow-300": "#FFE07E",
	"yellow-400": "#FFD553",
	"yellow-500": "#FFCB28",
	"yellow-600": "#E6B724",
	"yellow-700": "#B38E1C",
	"yellow-800": "#997A18",
	"yellow-900": "#806614",
	"yellow-950": "#6B5410",

	"amber-50": "#FFFAEA",
	"amber-100": "#FFF5D4",
	"amber-200": "#FFEAA9",
	"amber-300": "#FFE07E",
	"amber-400": "#FFD553",
	"amber-500": "#FFCB28",
	"amber-600": "#E6B724",
	"amber-700": "#B38E1C",
	"amber-800": "#997A18",
	"amber-900": "#806614",
	"amber-950": "#6B5410",

	"green-50": "#ECFDF5",
	"green-100": "#D1FAE5",
	"green-200": "#A7F3D0",
	"green-300": "#6EE7B7",
	"green-400": "#34D399",
	"green-500": "#10B981",
	"green-600": "#059669",
	"green-700": "#047857",
	"green-800": "#065F46",
	"green-900": "#064E3B",

	"teal-50": "#F0FDFA",
	"teal-100": "#CCFBF1",
	"teal-200": "#99F6E4",
	"teal-300": "#5EEAD4",
	"teal-400": "#2DD4BF",
	"teal-500": "#14B8A6",
	"teal-600": "#0D9488",
	"teal-700": "#0F766E",
	"teal-800": "#115E59",
	"teal-900": "#134E4A",

	"cyan-50": "#ECFEFF",
	"cyan-100": "#CFFAFE",
	"cyan-200": "#A5F3FC",
	"cyan-300": "#67E8F9",
	"cyan-400": "#22D3EE",
	"cyan-500": "#06B6D4",
	"cyan-600": "#0891B2",
	"cyan-700": "#0E7490",
	"cyan-800": "#155E75",
	"cyan-900": "#164E63",

	"lightBlue-50": "#F0F9FF",
	"lightBlue-100": "#E0F2FE",
	"lightBlue-200": "#BAE6FD",
	"lightBlue-300": "#7DD3FC",
	"lightBlue-400": "#38BDF8",
	"lightBlue-500": "#0EA5E9",
	"lightBlue-600": "#0284C7",
	"lightBlue-700": "#0369A1",
	"lightBlue-800": "#075985",
	"lightBlue-900": "#0C4A6E",

	"blue-50": "#EEF4FF",
	"blue-100": "#D9E6FE",
	"blue-200": "#BCD2FD",
	"blue-300": "#8FB2FB",
	"blue-400": "#5C8DF8",
	"blue-500": "#2C6AF2",
	"blue-600": "#1A56DB",
	"blue-700": "#1544AE",
	"blue-800": "#153A8B",
	"blue-900": "#16336E",
	"blue-950": "#122A5C",

	"purple-50": "#EEE6FB",
	"purple-100": "#DECCF6",
	"purple-200": "#CDB3F2",
	"purple-300": "#BC99EE",
	"purple-400": "#9B66E5",
	"purple-500": "#7933DD",
	"purple-600": "#691AD8",
	"purple-700": "#5800D4",
	"purple-800": "#4F00BF",
	"purple-900": "#4600AA",

	"violet-50": "#F5F3FF",
	"violet-100": "#EDE9FE",
	"violet-200": "#DDD6FE",
	"violet-300": "#C4B5FD",
	"violet-400": "#A78BFA",
	"violet-500": "#8B5CF6",
	"violet-600": "#7C3AED",
	"violet-700": "#6D28D9",
	"violet-800": "#5B21B6",
	"violet-900": "#4C1D95",

	"pink-50": "#FDF2F8",
	"pink-100": "#FCE7F3",
	"pink-200": "#FBCFE8",
	"pink-300": "#F9A8D4",
	"pink-400": "#F472B6",
	"pink-500": "#EC4899",
	"pink-600": "#DB2777",
	"pink-700": "#BE185D",
	"pink-800": "#9D174D",
	"pink-900": "#831843",

	"rose-50": "#FFF1F2",
	"rose-100": "#FFE4E6",
	"rose-200": "#FECDD3",
	"rose-300": "#FDA4AF",
	"rose-400": "#FB7185",
	"rose-500": "#F43F5E",
	"rose-600": "#E11D48",
	"rose-700": "#BE123C",
	"rose-800": "#9F1239",
	"rose-900": "#881337"
};

const theme = buildTheme(palette);
theme.colors = { ...palette, ...theme.colors };

/**
 * The colour variables: today's values on :root, the dark ones under data-mode="dark". Also the dark page, form
 * inputs (the forms plugin gives them a fixed white background) and the raised floating layers.
 */
const colourModeVariables = plugin(({ addBase }) => {
	const formFields =
		'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]), textarea, select';
	addBase({
		":root": theme.light,
		'[data-mode="dark"]': { colorScheme: "dark", ...theme.dark },
		'[data-mode="dark"] body': {
			backgroundColor: "rgb(var(--plenum-white))",
			color: "rgb(var(--plenum-gray-900))"
		},
		// floating layers are one step lighter than the page; a layer without one of these roles adds .surface-raised
		'[data-mode="dark"] :is([role="dialog"], [role="menu"], [role="listbox"], .surface-raised)': theme.raised,
		// :where() keeps these at the forms plugin's strength, so a class on the field still wins
		[`[data-mode="dark"] :where(${formFields})`]: {
			backgroundColor: "rgb(var(--plenum-white))",
			borderColor: "rgb(var(--plenum-gray-300))",
			color: "rgb(var(--plenum-gray-900))"
		},
		'[data-mode="dark"] :where(input, textarea)::placeholder': { color: "rgb(var(--plenum-gray-400))" },
		'[data-mode="dark"] :where([type="checkbox"], [type="radio"]):not(:checked)': {
			backgroundColor: "rgb(var(--plenum-white))",
			borderColor: "rgb(var(--plenum-gray-300))"
		}
	});
});

/** @type {import('tailwindcss').Config} */
module.exports = {
	// `dark:` classes apply while data-mode="dark" is on <html>
	darkMode: ["variant", '[data-mode="dark"] &'],
	theme: {
		extend: {
			fontFamily: {
				sans: ["TTInterphasesPro", "sans-serif"]
			},
			backgroundImage: (theme) => ({
				"label-gradient-focus": "linear-gradient(to top, #FFF 10px, transparent 10px)",
				"label-gradient-idle": "linear-gradient(to top, #FFF 10px, transparent 10px)"
			}),
			gridTemplateColumns: {
				// Simple 16 column grid
				mainContainer: "max-content 1fr 1fr"
			},
			gridTemplateRows: {
				// Simple 16 column grid
				header: "max-content 1fr 1fr"
			},
			colors: theme.colors,
			textColor: theme.textColor,
			backgroundColor: theme.backgroundColor,
			// a bare `border` or `divide-y` is gray-200, which follows the mode
			borderColor: { DEFAULT: variable("gray-200"), ...theme.lineColor },
			ringColor: theme.lineColor,
			outlineColor: theme.lineColor,
			divideColor: { DEFAULT: variable("gray-200"), ...theme.lineColor },
			fontWeight: {
				medium: 500
			},
			fontSize: {
				xs: ["0.75rem", "1rem"],
				sm: ["0.875rem", "1.25rem"],
				base: ["1rem", "1.5rem"],
				lg: ["1.125rem", "1.75rem"],
				xl: ["1.25rem", "1.75rem"],
				"2xl": ["1.5rem", "2rem"],
				"3xl": ["1.875rem", "2.25rem"],
				"4xl": ["2.25rem", "2.5rem"],
				"5xl": ["3rem", "3rem"],
				"6xl": ["3.75rem", "3.75rem"],
				"7xl": ["4.5rem", "4.5rem"],
				"8xl": ["6rem", "6rem"],
				"9xl": ["8rem", "8rem"]
			},
			animation: {
				enter: "fadeInLeft 300ms ease-out",
				exit: "fadeOutLeft 300ms ease-in forwards",
				quickBounce: "quickBounce 200ms ease-out forwards",
				fadeIn: "fadeIn 400ms ease-in-out forwards",
				spinSlower: "spin 0.8s linear infinite"
			},

			keyframes: {
				fadeIn: {
					"0%": {
						opacity: "0"
					},
					"100%": {
						opacity: "1"
					}
				},
				fadeInLeft: {
					"0%": {
						opacity: "0",
						transform: "translate(-2rem)"
					},
					"100%": {
						opacity: "1",
						transform: "translate(0)"
					}
				},
				quickBounce: {
					"0%": {
						transform: "translateY(0px)"
					},
					"50%": {
						transform: "translateY(-8px)"
					},
					"100%": {
						transform: "translateY(-4px)"
					}
				},
				fadeOutLeft: {
					"0%": {
						opacity: "1",
						transform: "translate(0)"
					},
					"100%": {
						opacity: "0",
						transform: "translate(-2rem)"
					}
				}
			},
			transitionProperty: {
				left: "left",
				height: "height"
			},
			spacing: {
				xxsm: "4px",
				xsm: "8px",
				sm: "12px",
				md: "16px",
				lg: "20px",
				xlg: "24px",
				xxlg: "28px",
				hg: "32px",
				xhg: "40px",
				xxhg: "80px"
			}
		}
	},
	plugins: [
		require("@tailwindcss/forms"),
		require("@tailwindcss/typography"),
		require("@headlessui/tailwindcss"),
		primaryVariables,
		colourModeVariables
	]
};

/** For tests and consumers that need the raw values: the light and dark variable values, and the contrast inputs. */
module.exports.colourMode = {
	light: theme.light,
	dark: theme.dark,
	raised: theme.raised,
	palette,
	neutralLight,
	STATUS_HUES,
	DARK_SURFACE
};
