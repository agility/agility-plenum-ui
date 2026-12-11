import { describe, expect, it } from "vitest";
import resolveConfig from "tailwindcss/resolveConfig";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const preset = require("../tailwind.preset");

const { light, dark, raised, palette, neutralLight, STATUS_HUES, DARK_SURFACE } = preset.colourMode;

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");
const toHex = (value) =>
	"#" +
	value
		.split(" ")
		.map((n) => Number(n).toString(16).padStart(2, "0"))
		.join("")
		.toUpperCase();
const luminance = (hex) => {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

const darkOf = (name) => toHex(dark[`--plenum-${name}`]);
const page = darkOf("white");
const surfaces = {
	page,
	panel: darkOf("warm-25"),
	shell: darkOf("warm-100"),
	"gray-50": darkOf("gray-50"),
	"gray-100": darkOf("gray-100"),
	raised: toHex(raised["--plenum-white"]),
	"raised gray-50": toHex(raised["--plenum-gray-50"]),
	"raised gray-100": toHex(raised["--plenum-gray-100"])
};

describe("colour mode: light is unchanged", () => {
	it("keeps every themed palette colour at its 2.7.0 value", () => {
		for (const [name, value] of Object.entries(light)) {
			const key = name.replace(/^--plenum-(text-|bg-)?/, "");
			if (key === "tint") continue;
			const expected = palette[key] ?? neutralLight[key];
			expect(value, name).toBe(channels(expected.toUpperCase()));
		}
	});

	it("keeps gray-800 and gray-950 at Tailwind's values, which 2.7.0 used", () => {
		expect(light["--plenum-gray-800"]).toBe(channels("#1F2937"));
		expect(light["--plenum-gray-950"]).toBe(channels("#030712"));
	});

	it("only sets the primary's text and line variables in dark mode, so light falls back to --primary-*", () => {
		expect(light["--plenum-text-primary"]).toBeUndefined();
		expect(light["--plenum-line-primary"]).toBeUndefined();
	});
});

describe("colour mode: the classes read the variables", () => {
	const theme = resolveConfig({ presets: [preset], content: [] }).theme;

	it("points the shared base, text, background and line colours at their own variables", () => {
		expect(theme.colors["gray-900"]).toBe("rgb(var(--plenum-gray-900) / <alpha-value>)");
		expect(theme.textColor["red-700"]).toBe("rgb(var(--plenum-text-red-700) / <alpha-value>)");
		expect(theme.backgroundColor["gray-800"]).toBe("rgb(var(--plenum-bg-gray-800) / <alpha-value>)");
		expect(theme.borderColor["primary-600"]).toBe(
			"rgb(var(--plenum-line-primary, var(--primary-600)) / <alpha-value>)"
		);
		expect(theme.borderColor.DEFAULT).toBe("rgb(var(--plenum-gray-200) / <alpha-value>)");
	});

	it("only sets the disabled primary's variables in dark mode, so light keeps blue-300 and white", () => {
		expect(light["--plenum-bg-primary-300"]).toBeUndefined();
		expect(light["--plenum-text-on-primary-disabled"]).toBeUndefined();
		const theme = resolveConfig({ content: [], presets: [preset] }).theme;
		expect(theme.backgroundColor["primary-300"]).toBe(
			"rgb(var(--plenum-bg-primary-300, var(--primary-300)) / <alpha-value>)"
		);
		expect(theme.textColor["on-primary-disabled"]).toBe(
			"rgb(var(--plenum-text-on-primary-disabled, 255 255 255) / <alpha-value>)"
		);
	});

	it("keeps text-white white and the primary background on --primary-*", () => {
		expect(theme.textColor.white).toBe("rgb(255 255 255 / <alpha-value>)");
		expect(theme.backgroundColor["primary-600"]).toBe("rgb(var(--primary-600) / <alpha-value>)");
	});

	it("adds a dark: variant on data-mode", () => {
		expect(preset.darkMode).toEqual(["variant", '[data-mode="dark"] &']);
	});
});

describe("colour mode: dark meets WCAG AA", () => {
	/** Checks a grey on every surface, using the raised value of that grey on the raised surfaces. */
	const onEverySurface = (label, colour, minimum, raisedColour = colour) => {
		for (const [surface, background] of Object.entries(surfaces)) {
			const foreground = surface.startsWith("raised") ? raisedColour : colour;
			expect(contrast(foreground, background), `${label} on ${surface}`).toBeGreaterThanOrEqual(minimum);
		}
	};
	const raisedOf = (name) => (raised[`--plenum-${name}`] ? toHex(raised[`--plenum-${name}`]) : darkOf(name));

	it("main, secondary and placeholder text are 4.5:1 or more on every surface", () => {
		onEverySurface("main text", darkOf("gray-900"), 4.5);
		onEverySurface("secondary text", darkOf("gray-500"), 4.5);
		onEverySurface("placeholder", darkOf("gray-400"), 4.5, raisedOf("gray-400"));
	});

	it("control borders are 3:1 or more on every surface", () => {
		onEverySurface("control border", darkOf("gray-300"), 3, raisedOf("gray-300"));
	});

	it("blue text is 4.5:1 or more on every surface and blue tint, and blue lines 3:1", () => {
		const blueText = toHex(dark["--plenum-text-primary"]);
		onEverySurface("blue text", blueText, 4.5);
		for (const step of [50, 100, 200]) {
			expect(
				contrast(blueText, toHex(dark[`--primary-${step}`])),
				`blue text on primary-${step}`
			).toBeGreaterThanOrEqual(4.5);
		}
		onEverySurface("blue line", toHex(dark["--plenum-line-primary"]), 3);
	});

	it("status text is 4.5:1 or more on its own tints and on the page", () => {
		for (const hue of STATUS_HUES) {
			for (const step of [600, 700, 800, 900]) {
				const text = toHex(dark[`--plenum-text-${hue}-${step}`]);
				for (const background of [page, ...[50, 100, 200].map((tint) => darkOf(`${hue}-${tint}`))]) {
					expect(contrast(text, background), `${hue}-${step} on ${background}`).toBeGreaterThanOrEqual(4.5);
				}
			}
		}
	});

	it("white text is 4.5:1 or more on the dark grey backgrounds and the primary button", () => {
		for (const step of [400, 500, 600, 700, 800, 900, 950]) {
			expect(
				contrast("#FFFFFF", toHex(dark[`--plenum-bg-gray-${step}`])),
				`white on bg-gray-${step}`
			).toBeGreaterThanOrEqual(4.5);
		}
		expect(contrast("#FFFFFF", palette["blue-600"])).toBeGreaterThanOrEqual(4.5);
	});

	it("the disabled primary button is quieter than the enabled one, on the page and in dialogs", () => {
		const fill = toHex(dark["--plenum-bg-primary-300"]);
		const label = toHex(dark["--plenum-text-on-primary-disabled"]);
		for (const surface of [page, surfaces.raised]) {
			expect(contrast(fill, surface), `disabled fill on ${surface}`).toBeLessThan(
				contrast(palette["blue-600"], surface)
			);
		}
		// disabled controls are exempt from WCAG's text minimum; the label still reads at 2.5:1 or more
		expect(contrast(label, fill)).toBeGreaterThanOrEqual(2.5);
		expect(contrast(label, fill)).toBeLessThan(contrast("#FFFFFF", palette["blue-600"]));
	});

	it("mixes status tints over the dark page", () => {
		expect(DARK_SURFACE).toBe(page);
	});
});
