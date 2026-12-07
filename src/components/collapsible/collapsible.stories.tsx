import type { Meta, StoryObj } from "@storybook/react-vite";
import { CodeBlock } from "@/components/code-block/code-block";
import { Box } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import {
	Collapsible,
	type CollapsibleRootProps,
	type CollapsibleTriggerSize,
	type CollapsibleTriggerVariant,
} from "./collapsible";

type StoryArgs = {
	defaultOpen: boolean;
	disabled: boolean;
	_hiddenUntilFound: boolean;
	_iconSide: "start" | "end";
	_size: CollapsibleTriggerSize;
	_variant: CollapsibleTriggerVariant;
};

const meta = {
	title: "Components/Collapsible",
	args: {
		defaultOpen: false,
		disabled: false,
		_hiddenUntilFound: false,
		_iconSide: "end",
		_size: "md",
		_variant: "default",
	},
	argTypes: {
		defaultOpen: { control: "boolean" },
		disabled: { control: "boolean" },
		_hiddenUntilFound: { control: "boolean" },
		_iconSide: { control: "inline-radio", options: ["start", "end"] },
		_size: { control: "select", options: ["xs", "sm", "md", "lg"] },
		_variant: { control: "select", options: ["default", "link"] },
	},
	decorators: [
		(Story) => (
			<Box maxWidth="520px">
				<Story />
			</Box>
		),
	],
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

export const Playground: Story = {
	render: ({ defaultOpen, disabled, _hiddenUntilFound, _iconSide, _size, _variant }) => (
		<Collapsible.Root
			key={`${defaultOpen}-${disabled}-${_hiddenUntilFound}-${_iconSide}-${_size}-${_variant}`}
			defaultOpen={defaultOpen}
			disabled={disabled}
		>
			<Collapsible.Trigger size={_size} variant={_variant}>
				{_iconSide === "start" ? <Collapsible.Icon side="start" /> : null}
				Deployment details
				{_iconSide === "end" ? <Collapsible.Icon /> : null}
			</Collapsible.Trigger>
			<Collapsible.Panel hiddenUntilFound={_hiddenUntilFound}>
				<Collapsible.Content>
					<span>Production · US West</span>
					<span>Last deployed 12 minutes ago</span>
				</Collapsible.Content>
			</Collapsible.Panel>
		</Collapsible.Root>
	),
};

function Example({
	children,
	label,
	variant,
	...props
}: CollapsibleRootProps & { label: string; variant?: CollapsibleTriggerVariant }) {
	return (
		<Collapsible.Root {...props}>
			<Collapsible.Trigger variant={variant}>
				{label}
				<Collapsible.Icon />
			</Collapsible.Trigger>
			<Collapsible.Panel>
				<Collapsible.Content>{children}</Collapsible.Content>
			</Collapsible.Panel>
		</Collapsible.Root>
	);
}

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen fill label="Basic">
				<Example label="Request details">
					The request reads project metadata and does not modify your workspace.
				</Example>
			</Specimen>
			<Specimen fill label="Default open">
				<Example defaultOpen label="Included files">
					<span>release-notes.md</span>
					<span>migration-guide.md</span>
				</Example>
			</Specimen>
			<Specimen fill label="Leading icon">
				<Collapsible.Root>
					<Collapsible.Trigger size="xs">
						<Collapsible.Icon side="start" />
						Permission details
					</Collapsible.Trigger>
					<Collapsible.Panel>
						<Collapsible.Content>
							<CodeBlock>{'{ "permission": "project:read" }'}</CodeBlock>
						</Collapsible.Content>
					</Collapsible.Panel>
				</Collapsible.Root>
			</Specimen>
			<Specimen fill label="Link">
				<Example label="Show deployment details" variant="link">
					Production · US West
				</Example>
			</Specimen>
			<Specimen fill label="Nested">
				<Example label="Advanced options">
					<Example label="Environment variables">
						Two variables will be inherited from the production environment.
					</Example>
				</Example>
			</Specimen>
			<Specimen fill label="Disabled">
				<Example disabled label="Activity summary">
					Activity is unavailable while the workspace is offline.
				</Example>
			</Specimen>
		</Specimens>
	),
};
