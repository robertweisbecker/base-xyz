import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconAgentSimple, IconUserFill } from "fyicons";
import { Button, IconButton } from "@/components/button/button";
import { Stack } from "@/components/layout/layout";
import { Menu } from "@/components/menu/menu";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Avatar, type AvatarProps, type AvatarSize } from "./avatar";

const image = "/avatar-example.svg";
const sizes = [4, 6, 8, 10, 12, 16] as const satisfies readonly AvatarSize[];
const iconOptions = {
	None: undefined,
	Robot: <IconAgentSimple size="1em" aria-hidden />,
	User: <IconUserFill size="1em" aria-hidden />,
};

const meta = {
	title: "Components/Avatar",
	component: Avatar,
	args: { imageAlt: "", name: "Ada Lovelace", shape: "circle", size: 8 },
	argTypes: {
		icon: { control: "select", options: Object.keys(iconOptions), mapping: iconOptions },
		image: { control: "text" },
		initials: { control: "text" },
		shape: { control: "inline-radio", options: ["circle", "rounded", "square"] },
		size: { control: "select", options: sizes },
	},
	parameters: {
		controls: { include: ["image", "imageAlt", "icon", "initials", "name", "size", "shape"] },
	},
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const row = { orientation: "horizontal", gap: 3, wrap: "wrap", align: "center" } as const;

const accountMenu = (
	<Menu.Popup positionerProps={{ align: "end" }}>
		<Menu.Item>View profile</Menu.Item>
		<Menu.Item>Manage account</Menu.Item>
		<Menu.Separator />
		<Menu.Item variant="error">Log out</Menu.Item>
	</Menu.Popup>
);

const options: [string, AvatarProps][] = [
	["Image", { image, initials: "AL", name: "Ada Lovelace" }],
	[
		"Custom icon overrides initials",
		{ icon: <IconAgentSimple size="1em" aria-hidden />, initials: "GR", name: "Grace Robot" },
	],
	["Explicit initials", { initials: "GH", name: "Grace Hopper" }],
	["Initials derived from name", { name: "Katherine Johnson" }],
	["Default icon", {}],
	[
		"Failed image fallback",
		{ image: "/missing-avatar.svg", initials: "MV", name: "Margaret Hamilton" },
	],
];

export const Options: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{options.map(([label, props]) => (
				<Specimen key={label} label={label}>
					<Avatar size={10} {...props} />
				</Specimen>
			))}
			<Specimen label="Menu triggers">
				<Stack {...row}>
					<Menu.Root>
						<Avatar
							aria-label="Open user settings"
							image={image}
							name="Ada Lovelace"
							render={
								<Menu.Trigger
									render={<Button nativeButton shape="circle" size="lg" variant="ghost" />}
								/>
							}
							size={10}
						/>
						{accountMenu}
					</Menu.Root>
					<Menu.Root>
						<Menu.Trigger
							render={
								<IconButton
									icon={<Avatar image={image} size={4} />}
									label="Ada Lovelace"
									variant="neutral"
								/>
							}
						/>
						{accountMenu}
					</Menu.Root>
				</Stack>
			</Specimen>
		</Specimens>
	),
};

export const Variants: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["circle", "rounded", "square"] as const).map((shape) => (
				<Specimen key={shape} label={shape}>
					<Avatar initials="AS" name={`Avatar ${shape}`} shape={shape} size={10} />
				</Specimen>
			))}
		</Specimens>
	),
};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Spacing scale">
				<Stack {...row}>
					{sizes.map((size) => (
						<Avatar
							key={size}
							initials={String(size)}
							name={`${size} spacing step avatar`}
							size={size}
						/>
					))}
				</Stack>
			</Specimen>
			<Specimen label="Responsive: 6 by default, 12 from medium">
				<Avatar image={image} name="Responsive avatar" size={{ default: 6, md: 12 }} />
			</Specimen>
		</Specimens>
	),
};
