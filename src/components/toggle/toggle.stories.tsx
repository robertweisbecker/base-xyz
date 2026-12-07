import {
	IconBell,
	IconBellSlash,
	IconItalic,
	IconPin,
	IconPinFill,
	IconTextAlignCenter,
	IconTextAlignEnd,
	IconTextAlignStart,
	IconTextBold,
	IconTextBoldInactive,
	IconTextUnderline,
} from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Toggle, ToggleGroup, type ToggleProps, type ToggleVariant } from "./toggle";

const iconOptions = {
	None: undefined,
	Pin: <IconPin size="1em" aria-hidden />,
	"Pin Fill": <IconPinFill size="1em" aria-hidden />,
	Bell: <IconBell size="1em" aria-hidden />,
	"Bell slash": <IconBellSlash size="1em" aria-hidden />,
};

const variants: ToggleVariant[] = [
	"primary",
	"subtle",
	"secondary",
	"neutral",
	"ghost",
	"plain",
	"error",
];

type TogglePlaygroundArgs = ToggleProps & {
	_appearance: "button" | "iconButton";
	_join: boolean;
	_multiple: boolean;
	_orientation: "horizontal" | "vertical";
};

function TogglePlaygroundPreview({
	_appearance = "button",
	_join = false,
	_multiple = false,
	_orientation = "horizontal",
	children,
	icon,
	label,
	pressedIcon,
	shape,
	startSlot,
	tooltip,
	...args
}: TogglePlaygroundArgs) {
	const singleToggle =
		_appearance === "iconButton" ? (
			<Toggle
				key={`${args.defaultPressed}-${args.disabled}-icon`}
				{...args}
				icon={icon ?? iconOptions.Pin}
				label={label || "Notifications"}
				pressedIcon={pressedIcon}
				shape={shape === "circle" || shape === "square" ? shape : "square"}
				tooltip={tooltip}
			/>
		) : (
			<Toggle
				key={`${args.defaultPressed}-${args.disabled}-button`}
				{...args}
				pressedIcon={pressedIcon}
				shape={shape}
				startSlot={startSlot}
			>
				{children}
			</Toggle>
		);

	return (
		<Specimens>
			<Specimen label="Toggle">{singleToggle}</Specimen>
			<Specimen label="Toggle group">
				<ToggleGroup
					key={`${_join}-${_multiple}-${_orientation}-${args.variant}-${args.size}`}
					aria-label={_multiple ? "Text formatting" : "Text alignment"}
					defaultValue={_multiple ? ["italic", "underline"] : ["center"]}
					join={_join}
					multiple={_multiple}
					orientation={_orientation}
				>
					{_multiple ? (
						<FormattingToggles variant={args.variant} />
					) : (
						<AlignmentToggles variant={args.variant} />
					)}
				</ToggleGroup>
			</Specimen>
		</Specimens>
	);
}

function AlignmentToggles({ variant }: { variant?: ToggleVariant }) {
	return (
		<>
			<Toggle
				icon={<IconTextAlignStart size="1em" aria-hidden />}
				label="Align left"
				value="left"
				variant={variant}
			/>
			<Toggle
				icon={<IconTextAlignCenter size="1em" aria-hidden />}
				label="Align center"
				value="center"
				variant={variant}
			/>
			<Toggle
				icon={<IconTextAlignEnd size="1em" aria-hidden />}
				label="Align right"
				value="right"
				variant={variant}
			/>
		</>
	);
}

function FormattingToggles({ variant }: { variant?: ToggleVariant }) {
	return (
		<>
			<Toggle
				icon={<IconTextBoldInactive size="1em" aria-hidden />}
				pressedIcon={<IconTextBold size="1em" aria-hidden />}
				label="Bold"
				value="bold"
				variant={variant}
			/>
			<Toggle
				icon={<IconItalic size="1em" aria-hidden />}
				label="Italic"
				value="italic"
				variant={variant}
			/>
			<Toggle
				icon={<IconTextUnderline size="1em" aria-hidden />}
				label="Underline"
				value="underline"
				variant={variant}
			/>
		</>
	);
}

function SegmentToggles({ variant }: { variant?: ToggleVariant }) {
	return (
		<>
			<Toggle value="left" variant={variant}>
				Left
			</Toggle>
			<Toggle value="center" variant={variant}>
				Center
			</Toggle>
			<Toggle value="right" variant={variant}>
				Right
			</Toggle>
		</>
	);
}

const meta = {
	title: "Components/Toggle",
	component: Toggle,
	render: TogglePlaygroundPreview,
	args: {
		_appearance: "button",
		_join: true,
		_multiple: false,
		_orientation: "horizontal",
		children: "Pin message",
		defaultPressed: false,
		disabled: false,
		pressedIcon: iconOptions["Pin Fill"],
		startSlot: iconOptions.Pin,
		variant: "ghost",
		size: "md",
		shape: "default",
	},
	argTypes: {
		_appearance: { control: "inline-radio", options: ["button", "iconButton"] },
		_orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
		children: { control: "text" },
		label: { control: "text" },
		variant: { control: "select", options: variants },
		size: { control: "select", options: ["xs", "sm", "md", "lg"] },
		shape: { control: "select", options: ["default", "pill", "circle", "square"] },
		icon: { control: "select", options: Object.keys(iconOptions), mapping: iconOptions },
		pressedIcon: { control: "select", options: Object.keys(iconOptions), mapping: iconOptions },
		startSlot: { control: "select", options: Object.keys(iconOptions), mapping: iconOptions },
		tooltip: { control: "text" },
	},
	parameters: {
		controls: {
			include: [
				"_appearance",
				"_join",
				"_multiple",
				"_orientation",
				"children",
				"defaultPressed",
				"disabled",
				"icon",
				"label",
				"pressedIcon",
				"startSlot",
				"tooltip",
				"variant",
				"size",
				"shape",
			],
		},
	},
} satisfies Meta<TogglePlaygroundArgs>;

export default meta;
type Story = StoryObj<TogglePlaygroundArgs>;

export const Playground: Story = {};

const row = { align: "center", gap: 3, orientation: "horizontal", wrap: "wrap" } as const;

export const Variants: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{variants.map((variant) => (
				<Specimen key={variant} label={variant}>
					<Stack {...row}>
						<Toggle variant={variant}>Off</Toggle>
						<Toggle variant={variant} defaultPressed>
							On
						</Toggle>
						<ToggleGroup aria-label={`${variant} alignment`} defaultValue={["center"]} join>
							<SegmentToggles variant={variant} />
						</ToggleGroup>
						<ToggleGroup
							multiple
							aria-label={`${variant} formatting`}
							defaultValue={["italic", "underline"]}
							join
						>
							<FormattingToggles variant={variant} />
						</ToggleGroup>
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};

const bell = { pressedIcon: <IconBell size="1em" aria-hidden /> } as const;
const bellSlash = <IconBellSlash size="1em" aria-hidden />;

export const SizesAndIcons: Story = {
	name: "Sizes and icons",
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["xs", "sm", "md", "lg"] as const).map((size) => (
				<Specimen key={size} label={size}>
					<Stack {...row}>
						{[false, true].map((defaultPressed) => (
							<Toggle
								key={`text-${defaultPressed}`}
								{...bell}
								defaultPressed={defaultPressed}
								size={size}
								startSlot={bellSlash}
							>
								Notifications
							</Toggle>
						))}
						{[false, true].map((defaultPressed) => (
							<Toggle
								key={`icon-${defaultPressed}`}
								{...bell}
								defaultPressed={defaultPressed}
								icon={bellSlash}
								label="Notifications"
								size={size}
							/>
						))}
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Selection">
				<Stack {...row}>
					<Toggle>Off</Toggle>
					<Toggle defaultPressed>On</Toggle>
				</Stack>
			</Specimen>
			<Specimen label="Disabled">
				<Stack {...row}>
					<Toggle disabled>Disabled off</Toggle>
					<Toggle defaultPressed disabled>
						Disabled on
					</Toggle>
				</Stack>
			</Specimen>
		</Specimens>
	),
};

export const Groups: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Single selection">
				<ToggleGroup aria-label="Text alignment" defaultValue={["left"]}>
					<AlignmentToggles />
				</ToggleGroup>
			</Specimen>
			<Specimen label="Multiple selection">
				<ToggleGroup multiple aria-label="Text formatting" defaultValue={["bold", "italic"]}>
					<FormattingToggles />
				</ToggleGroup>
			</Specimen>
			<Specimen label="Joined, vertical">
				<Stack {...row}>
					<ToggleGroup
						aria-label="Vertical alignment"
						defaultValue={["center"]}
						join
						orientation="vertical"
					>
						<SegmentToggles variant="secondary" />
					</ToggleGroup>
					<ToggleGroup
						multiple
						aria-label="Vertical formatting"
						defaultValue={["italic", "underline"]}
						join
						orientation="vertical"
					>
						<FormattingToggles variant="secondary" />
					</ToggleGroup>
				</Stack>
			</Specimen>
		</Specimens>
	),
};
