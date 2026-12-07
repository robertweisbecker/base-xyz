import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "@/components/button/button";
import { Combobox } from "@/components/combobox/combobox-field";
import { Field, type FieldRootProps } from "@/components/field/field";
import { Label } from "@/components/label/label";
import { Stack } from "@/components/layout/layout";
import { NumberField } from "@/components/number-field/number-field";
import { Select } from "@/components/select/select";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { Textarea } from "@/components/textarea/textarea";
import { TextField, type TextFieldProps } from "./text-field";

const meta = {
	title: "Components/Text field",
	component: TextField,
	args: {
		"aria-label": "Workspace name",
		placeholder: "e.g. Acme Studio",
		defaultValue: "",
		disabled: false,
		"aria-invalid": false,
		readOnly: false,
		required: false,
		size: "md",
		type: "text",
	},
	argTypes: {
		"aria-invalid": { control: "boolean" },
		size: { control: "inline-radio", options: ["sm", "md", "lg"] },
		type: { control: "select", options: ["text", "email", "password", "search", "url"] },
	},
	parameters: {
		controls: {
			include: [
				"aria-label",
				"placeholder",
				"defaultValue",
				"disabled",
				"aria-invalid",
				"readOnly",
				"required",
				"size",
				"type",
			],
		},
	},
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
	render: (args) => (
		<TextField
			key={`${args.defaultValue}-${args.disabled}-${args.readOnly}-${args.size}-${args.type}`}
			{...args}
		/>
	),
};

export const Sizes: Story = {
	name: "Field family sizing",
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md", "lg"] as const).map((size) => (
				<Specimen key={size} label={size}>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						<TextField aria-label="Text field" defaultValue="Shared control surface" size={size} />
						<Textarea
							aria-label="Textarea"
							defaultValue="Shared control surface"
							size={size}
							rows={1}
						/>
						<NumberField.Root defaultValue={8} size={size}>
							<NumberField.Control aria-label="Number field" />
						</NumberField.Root>
						<Select.Root<string>
							defaultValue="React"
							items={[{ label: "React", value: "React" }]}
							size={size}
						>
							<Select.Trigger aria-label="Select" />
							<Select.Popup>
								<Select.List>
									<Select.Item value="React">React</Select.Item>
								</Select.List>
							</Select.Popup>
						</Select.Root>
						<Combobox.Root items={["React"]} size={size}>
							<Combobox.InputGroup>
								<Combobox.Input aria-label="Combobox" placeholder="Shared control surface" />
							</Combobox.InputGroup>
							<Combobox.Popup>
								<Combobox.List>
									<Combobox.Item value="React">React</Combobox.Item>
								</Combobox.List>
							</Combobox.Popup>
						</Combobox.Root>
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};

const states: [string, TextFieldProps, FieldRootProps?, string?][] = [
	["Default", { placeholder: "e.g. Acme Studio" }],
	["Filled", { defaultValue: "Design Ops" }],
	["Invalid", { defaultValue: "ab" }, { invalid: true }],
	["Required", { placeholder: "e.g. Acme Studio", required: true }],
	[
		"Read-only, filled",
		{ defaultValue: "Design Ops", readOnly: true },
		{},
		"Workspace names cannot be edited in this view.",
	],
	["Read-only, empty", { placeholder: "e.g. Acme Studio", readOnly: true }],
	[
		"Disabled",
		{ defaultValue: "Design Ops" },
		{ disabled: true },
		"Workspace names are managed by an administrator.",
	],
];

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{states.map(([label, props, root, description]) => (
				<Specimen key={label} label={label}>
					<Field.Root {...root}>
						<Label>Workspace name</Label>
						<TextField {...props} />
						{description && <Field.Description>{description}</Field.Description>}
						<Field.Error match={root?.invalid}>Use at least three characters.</Field.Error>
					</Field.Root>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Controlled: Story = {
	parameters: { controls: { disable: true } },
	render: function Render() {
		const [value, setValue] = useState("design-system");
		const [submitted, setSubmitted] = useState("");
		return (
			<form
				onSubmit={(event) => {
					event.preventDefault();
					setSubmitted(String(new FormData(event.currentTarget).get("project") ?? ""));
				}}
			>
				<Stack gap={3} maxWidth="360px">
					<TextField
						aria-label="Project slug"
						name="project"
						required
						value={value}
						onValueChange={setValue}
					/>
					<Text size="1" color="muted">
						Current value: {value}
					</Text>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						<Button type="submit">Save project</Button>
						<Button type="button" variant="secondary" onClick={() => setValue("design-system")}>
							Reset value
						</Button>
					</Stack>
					<output aria-label="Submitted project">{submitted}</output>
				</Stack>
			</form>
		);
	},
};
