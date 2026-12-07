import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconArrowUp, IconPaperclip, IconSearch } from "fyicons";
import { useState } from "react";
import { Button, IconButton } from "@/components/button/button";
import { Field } from "@/components/field/field";
import { Form } from "@/components/form/form";
import { Label } from "@/components/label/label";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { InputGroup, type InputGroupRootProps } from "./input-group";

const meta = {
	title: "Components/Input group",
	component: InputGroup.Root,
	args: { size: "md", variant: "standard" },
	argTypes: {
		size: { control: "inline-radio", options: ["sm", "md", "lg"] },
		variant: { control: "inline-radio", options: ["standard", "elevated", "subtle"] },
	},
	parameters: { controls: { include: ["size", "variant"] } },
} satisfies Meta<typeof InputGroup.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

const search = <IconSearch size="1em" aria-hidden />;

export const Playground: Story = {
	render: (args) => (
		<Field.Root>
			<Label>Search projects</Label>
			<InputGroup.Root {...args}>
				<InputGroup.Input placeholder="Search by name…" />
				<InputGroup.Addon>{search}</InputGroup.Addon>
				<InputGroup.Addon position="end">⌘ K</InputGroup.Addon>
			</InputGroup.Root>
			<Field.Description>Search across projects in the current workspace.</Field.Description>
		</Field.Root>
	),
};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md", "lg"] as const).map((size) => (
				<Specimen key={size} label={size}>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						<InputGroup.Root size={size}>
							<InputGroup.Input aria-label={`${size} input group`} defaultValue="Search projects" />
							<InputGroup.Addon>{search}</InputGroup.Addon>
							<InputGroup.Addon position="end">
								<Button size="xs" variant="neutral">
									Action
								</Button>
							</InputGroup.Addon>
						</InputGroup.Root>
						<Button size={size}>Button compare</Button>
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Variants: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["standard", "elevated", "subtle"] as const).map((variant) => (
				<Specimen key={variant} label={variant}>
					<InputGroup.Root variant={variant}>
						<InputGroup.Input aria-label={`${variant} input group`} placeholder="Enter a value…" />
					</InputGroup.Root>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Alignments: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Start and end addons">
				<InputGroup.Root>
					<InputGroup.Input aria-label="Inline start and end" placeholder="Search…" />
					<InputGroup.Addon>{search}</InputGroup.Addon>
					<InputGroup.Addon position="end">⌘ K</InputGroup.Addon>
				</InputGroup.Root>
			</Specimen>
			<Specimen label="Header and footer actions" fill>
				<InputGroup.Root variant="elevated">
					<InputGroup.Header>
						<label htmlFor="header-and-footer-message">Draft a reply</label>
					</InputGroup.Header>
					<InputGroup.Textarea id="header-and-footer-message" placeholder="Write a reply…" />
					<InputGroup.Footer>
						<InputGroup.Actions>
							<IconButton
								icon={<IconPaperclip size="1em" aria-hidden />}
								label="Attach a file"
								variant="ghost"
								size="sm"
							/>
						</InputGroup.Actions>
						<InputGroup.Actions>
							<IconButton
								icon={<IconArrowUp size="1em" aria-hidden />}
								label="Send message"
								size="sm"
							/>
						</InputGroup.Actions>
					</InputGroup.Footer>
				</InputGroup.Root>
			</Specimen>
		</Specimens>
	),
};

const states: [string, InputGroupRootProps["variant"], Parameters<typeof InputGroup.Input>[0]][] = [
	["Default", "standard", { placeholder: "Enter a value…" }],
	["Filled", "standard", { defaultValue: "Design system" }],
	["Invalid", "standard", { defaultValue: "x", "aria-invalid": true }],
	["Required", "standard", { placeholder: "Enter a value…", required: true }],
	["Read-only, filled", "standard", { defaultValue: "Published", readOnly: true }],
	["Read-only, empty", "standard", { placeholder: "Enter a value…", readOnly: true }],
	["Disabled", "standard", { defaultValue: "Unavailable", disabled: true }],
	["Disabled elevated", "elevated", { defaultValue: "Unavailable", disabled: true }],
];

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{states.map(([label, variant, props]) => (
				<Specimen key={label} label={label}>
					<InputGroup.Root variant={variant}>
						<InputGroup.Input aria-label={`${label} input`} {...props} />
					</InputGroup.Root>
				</Specimen>
			))}
			<Specimen label="Invalid and disabled textareas" fill>
				<Stack gap={3}>
					<InputGroup.Root>
						<InputGroup.Textarea
							aria-invalid="true"
							aria-label="Invalid textarea"
							defaultValue="Add more detail."
							rows={3}
						/>
					</InputGroup.Root>
					<InputGroup.Root variant="elevated">
						<InputGroup.Textarea
							aria-label="Disabled textarea"
							defaultValue="Unavailable"
							disabled
							rows={3}
						/>
					</InputGroup.Root>
				</Stack>
			</Specimen>
		</Specimens>
	),
};

export const Controlled: Story = {
	parameters: { controls: { disable: true } },
	render: function Render() {
		const [value, setValue] = useState("The change is ready for review.");
		const [submitted, setSubmitted] = useState("");
		return (
			<Form<{ reply: string }> onFormSubmit={(values) => setSubmitted(values.reply)}>
				<Stack gap={3} maxWidth="32rem">
					<Field.Root name="reply" validationMode="onChange">
						<Label>Review reply</Label>
						<InputGroup.Root>
							<InputGroup.Textarea
								value={value}
								onChange={(event) => setValue(event.currentTarget.value)}
								minRows={2}
								maxRows={4}
								required
							/>
							<InputGroup.Footer>
								<Button type="button" variant="secondary" size="sm" onClick={() => setValue("")}>
									Clear reply
								</Button>
								<Button type="submit" size="sm">
									Send reply
								</Button>
							</InputGroup.Footer>
						</InputGroup.Root>
						<Field.Error />
						<Field.Validity>
							{(state) => <output aria-label="Validated reply">{String(state.value ?? "")}</output>}
						</Field.Validity>
					</Field.Root>
					<output aria-label="Submitted reply">{submitted}</output>
				</Stack>
			</Form>
		);
	},
};
