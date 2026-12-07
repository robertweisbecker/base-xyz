import { IconArrowRight, IconPlus } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps } from "react";
import { Stack } from "@/components/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { LinkButton } from "./link-button";

const iconOptions = {
	None: undefined,
	Add: <IconPlus size="1em" aria-hidden />,
	Continue: <IconArrowRight size="1em" aria-hidden />,
};

type LinkButtonStoryArgs = ComponentProps<typeof LinkButton>;

const meta = {
	title: "Components/Link/Link button",
	component: LinkButton,
	args: {
		children: "Create project",
		endSlot: undefined,
		external: false,
		href: "#create-project",
		id: "link-button-playground",
		shape: "default",
		size: "md",
		startSlot: undefined,
		variant: "primary",
	},
	argTypes: {
		children: { control: "text" },
		endSlot: { control: "select", mapping: iconOptions, options: Object.keys(iconOptions) },
		shape: { control: "select", options: ["default", "pill", "circle", "square"] },
		size: { control: "select", options: ["xs", "sm", "md", "lg"] },
		startSlot: { control: "select", mapping: iconOptions, options: Object.keys(iconOptions) },
		variant: {
			control: "select",
			options: ["primary", "subtle", "secondary", "neutral", "ghost", "plain", "error"],
		},
	},
	parameters: {
		controls: {
			include: ["children", "href", "external", "variant", "size", "shape", "startSlot", "endSlot"],
		},
		docs: {
			description: {
				component:
					"A semantic link with Button presentation. It renders an anchor by default and accepts a render prop for router link components.",
			},
		},
	},
} satisfies Meta<LinkButtonStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Actions that navigate">
				<Stack align="center" gap={3} orientation="horizontal" wrap="wrap">
					<LinkButton href="#create-project" startSlot={<IconPlus size="1em" aria-hidden />}>
						Create project
					</LinkButton>
					<LinkButton href="#project-overview" variant="secondary">
						Project overview
					</LinkButton>
					<LinkButton
						external
						href="https://base-ui.com/react/components/button#rendering-links-as-buttons"
						variant="neutral"
					>
						Base UI guidance
					</LinkButton>
				</Stack>
			</Specimen>
			<Specimen label="Sizes and shapes">
				<Stack align="center" gap={3} orientation="horizontal" wrap="wrap">
					<LinkButton href="#previous" size="xs" variant="ghost">
						Previous
					</LinkButton>
					<LinkButton
						href="#continue"
						endSlot={<IconArrowRight size="1em" aria-hidden />}
						size="sm"
					>
						Continue
					</LinkButton>
					<LinkButton href="#invite" shape="pill" variant="subtle">
						Invite people
					</LinkButton>
				</Stack>
			</Specimen>
		</Specimens>
	),
};

export const Rendering: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Rendered as a router link">
				<LinkButton
					id="link-button-rendered"
					render={<RouterLink to="#router-dashboard" />}
					variant="secondary"
				>
					Open dashboard
				</LinkButton>
			</Specimen>
		</Specimens>
	),
};

function RouterLink({ to, ...props }: ComponentProps<"a"> & { to: string }) {
	return <a data-router-link="" href={to} {...props} />;
}
