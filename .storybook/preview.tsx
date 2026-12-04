import { Preview } from "@storybook/react";
import Layout from "./Layout";
import React from "react";
import "../app/globals.css";
// import "./fonts.css"

const preview: Preview = {
	// PROD-3553: a toolbar switch between light and dark, which sets data-mode on <html> as consumers do
	globalTypes: {
		mode: {
			description: "Colour mode",
			defaultValue: "light",
			toolbar: {
				title: "Mode",
				icon: "mirror",
				items: [
					{ value: "light", title: "Light", icon: "sun" },
					{ value: "dark", title: "Dark", icon: "moon" }
				],
				dynamicTitle: true
			}
		}
	},
	parameters: {
		options: {
			storySort: {
				method: "alphabetical",
				order: ["atoms", "molecules", "organisms"]
			}
		},
		actions: { argTypesRegex: "^on[A-Z].*" },
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/
			}
		}
	},
	decorators: [
		(Story, context) => {
			if (context.globals.mode === "dark") document.documentElement.setAttribute("data-mode", "dark");
			else document.documentElement.removeAttribute("data-mode");
			return (
				<Layout>
					<Story />
				</Layout>
			);
		}
	]
};
export default preview;
