import type { Decorator, Preview } from "@storybook/react-vite";
import "../src/styles/index.css";
import "./docs.css";
import "./reduced-motion.css";
import { ReducedMotionFrame, StorybookDocs, StorybookTheme } from "./appearance";

const withTheme: Decorator = (Story, context) => (
	<StorybookTheme appearance={context.globals.appearance}>
		<Story />
	</StorybookTheme>
);

const withReducedMotion: Decorator = (Story, context) => (
	<ReducedMotionFrame reducedMotion={context.globals.reducedMotion === "reduce"}>
		<Story />
	</ReducedMotionFrame>
);

const preview: Preview = {
	decorators: [withTheme, withReducedMotion],
	globalTypes: {
		appearance: {
			description: "Theme",
			toolbar: {
				title: "Theme",
				items: [
					{ value: "system", title: "System", icon: "paintbrush" },
					{ value: "light", title: "Light", icon: "sun" },
					{ value: "dark", title: "Dark", icon: "moon" },
					{ value: "mp-light", title: "mp-light", icon: "paintbrush" },
				],
			},
		},
		reducedMotion: {
			description: "Global motion preference",
			toolbar: {
				dynamicTitle: false,
				title: "Motion",
				items: [
					{ value: "system", title: "On", icon: "lightning" },
					{ value: "reduce", title: "Off", icon: "lightningoff" },
				],
			},
		},
	},
	initialGlobals: {
		appearance: document.documentElement.dataset.storybookAppearance ?? "system",
		reducedMotion: "system",
	},
	parameters: {
		docs: {
			container: StorybookDocs,
		},
		layout: "padded",
		controls: {
			expanded: true,
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i,
			},
		},
		a11y: {
			test: "error",
		},
	},
	tags: ["autodocs"],
};

export default preview;
