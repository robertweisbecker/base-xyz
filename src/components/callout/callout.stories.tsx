import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { IconAlert, IconCircleCheck, IconInfo, IconWarning } from "fyicons";
import { Button } from "@/components/button/button";
import { CloseButton } from "@/components/button/close-button";
import { Stack } from "@/components/layout/layout";
import { Link } from "@/components/link/link";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Callout, type CalloutHue } from "./callout";

const iconOptions = {
	None: undefined,
	Information: <IconInfo size="1em" aria-hidden />,
	Success: <IconCircleCheck size="1em" aria-hidden />,
	Warning: <IconWarning size="1em" aria-hidden />,
};

const actionOptions = {
	None: undefined,
	Button: (
		<Button size="sm" variant="secondary">
			Review
		</Button>
	),
	Close: <CloseButton label="Dismiss callout" />,
	Link: (
		<Link href="#details" color="inherit">
			View details
		</Link>
	),
};

const meta = {
	title: "Components/Callout",
	component: Callout,
	args: {
		alert: false,
		description: "A new version is ready to install.",
		hue: "accent",
		icon: iconOptions.Information,
		title: "Update available",
		variant: "default",
	},
	argTypes: {
		action: { control: "select", mapping: actionOptions, options: Object.keys(actionOptions) },
		description: { control: "text" },
		hue: { control: "inline-radio", options: ["accent", "error", "warning", "success", "neutral"] },
		icon: { control: "select", mapping: iconOptions, options: Object.keys(iconOptions) },
		title: { control: "text" },
		variant: { control: "inline-radio", options: ["default", "banner"] },
	},
	parameters: {
		controls: { include: ["title", "description", "icon", "action", "hue", "variant", "alert"] },
	},
} satisfies Meta<typeof Callout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const examplesByHue = {
	accent: {
		description: "A new version is ready to install.",
		icon: iconOptions.Information,
		title: "Update available",
	},
	error: {
		description: "We couldn't save your changes. Please try again.",
		icon: <IconAlert size="1em" aria-hidden />,
		title: "Save failed",
	},
	warning: {
		description: "Your session will expire in five minutes.",
		icon: iconOptions.Warning,
		title: "Session expiring",
	},
	success: {
		description: "The production release completed successfully.",
		icon: iconOptions.Success,
		title: "Deployment complete",
	},
	neutral: {
		description: "This service will be unavailable for ten minutes.",
		icon: iconOptions.Information,
		title: "Maintenance scheduled",
	},
} as const satisfies Record<CalloutHue, { description: string; icon: ReactNode; title: string }>;

const hues = ["accent", "error", "warning", "success", "neutral"] as const;

export const Variants: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["default", "banner"] as const).map((variant) => (
				<Specimen key={variant} label={variant} fill>
					<Stack gap={3}>
						{hues.map((hue) => (
							<Callout
								key={hue}
								{...examplesByHue[hue]}
								hue={hue}
								variant={variant}
								action={
									variant === "banner" && (
										<CloseButton label={`Dismiss ${examplesByHue[hue].title}`} />
									)
								}
							/>
						))}
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Options: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="With action" fill>
				<Callout
					action={
						<Button size="sm" variant="secondary">
							Review changes
						</Button>
					}
					{...examplesByHue.accent}
				/>
			</Specimen>
			<Specimen label="Without title" fill>
				<Callout
					description="Background synchronization has completed."
					hue="success"
					icon={iconOptions.Success}
				/>
			</Specimen>
			<Specimen label="Alert banner" fill>
				<Callout
					action={<CloseButton label="Dismiss save error" />}
					alert
					description="We couldn't save your changes."
					hue="error"
					icon={<IconAlert size="1em" aria-hidden />}
					variant="banner"
				/>
			</Specimen>
		</Specimens>
	),
};
