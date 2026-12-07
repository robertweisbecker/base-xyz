import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { Button } from "@/components/button/button";
import { Field, type FieldRootProps } from "@/components/field/field";
import { Form } from "@/components/form/form";
import { Label } from "@/components/label/label";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Textarea, type TextareaProps } from "./textarea";

const meta = {
	title: "Components/Textarea",
	component: Textarea,
	args: {
		"aria-label": "Project update",
		placeholder: "What changed?",
		defaultValue: "",
		disabled: false,
		"aria-invalid": false,
		readOnly: false,
		required: false,
		rows: 5,
		minRows: undefined,
		maxRows: undefined,
		size: "md",
	},
	argTypes: {
		"aria-invalid": { control: "boolean" },
		rows: { control: { type: "number", min: 2, max: 12, step: 1 } },
		minRows: { control: { type: "number", min: 1, max: 12, step: 1 } },
		maxRows: { control: { type: "number", min: 1, max: 20, step: 1 } },
		size: { control: "inline-radio", options: ["sm", "md", "lg"] },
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
				"rows",
				"minRows",
				"maxRows",
				"size",
			],
		},
	},
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
	render: (args) => (
		<Textarea
			key={`${args.defaultValue}-${args.disabled}-${args.readOnly}-${args.rows}-${args.minRows}-${args.maxRows}-${args.size}`}
			{...args}
		/>
	),
};

const examples: [string, TextareaProps, FieldRootProps?, string?][] = [
	["Default", { placeholder: "What changed?" }],
	["Filled", { defaultValue: "The new navigation is ready for review." }],
	["Invalid", { defaultValue: "Draft" }, { invalid: true }],
	["Required", { placeholder: "What changed?", required: true }],
	[
		"Read-only, filled",
		{ defaultValue: "This update has already been published.", readOnly: true },
		{},
		"Published updates cannot be edited.",
	],
	["Read-only, empty", { placeholder: "What changed?", readOnly: true }],
	["Disabled", { defaultValue: "Updates are disabled for archived projects." }, { disabled: true }],
	[
		"Rows only",
		{ rows: 2, defaultValue: "The native rows height remains fixed while extra content scrolls." },
	],
	[
		"Minimum rows",
		{
			rows: 2,
			minRows: 3,
			defaultValue: "The textarea grows with content and never becomes shorter than three rows.",
		},
	],
	[
		"Maximum rows",
		{
			rows: 2,
			maxRows: 4,
			defaultValue:
				"The textarea grows from its rows value up to four rows, then scrolls as more content is added.",
		},
	],
	[
		"Minimum and maximum rows",
		{
			minRows: 2,
			maxRows: 4,
			defaultValue: "The textarea grows between its two configured row limits.",
		},
	],
];

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{examples.map(([label, props, root, description]) => (
				<Specimen key={label} label={label} fill>
					<Field.Root {...root}>
						<Label>Project update</Label>
						<Textarea {...props} />
						{description && <Field.Description>{description}</Field.Description>}
						<Field.Error match={root?.invalid}>Add at least 20 characters.</Field.Error>
					</Field.Root>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md", "lg"] as const).map((size) => (
				<Specimen key={size} label={size} fill>
					<Textarea
						aria-label={`${size} textarea`}
						defaultValue="Project update"
						rows={2}
						size={size}
					/>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Controlled: Story = {
	parameters: { controls: { disable: true } },
	render: function Render() {
		const [value, setValue] = useState("The release is ready.");
		const [submitted, setSubmitted] = useState("");
		const textareaRef = useRef<HTMLTextAreaElement>(null);
		return (
			<Form<{ update: string }> onFormSubmit={(values) => setSubmitted(values.update)}>
				<Stack gap={3} maxWidth="420px">
					<Field.Root name="update" validationMode="onChange">
						<Label>Release summary</Label>
						<Textarea
							ref={textareaRef}
							value={value}
							onChange={(event) => {
								const nextValue = event.currentTarget.value.trimStart();
								if (nextValue.length <= 120) setValue(nextValue);
							}}
							minRows={2}
							maxRows={4}
							required
						/>
						<Field.Description>
							Leading spaces are removed. Updates are limited to 120 characters.
						</Field.Description>
						<Field.Error />
						<Field.Validity>
							{(state) => (
								<output aria-label="Validated update">{String(state.value ?? "")}</output>
							)}
						</Field.Validity>
					</Field.Root>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						<Button type="submit">Save update</Button>
						<Button
							type="button"
							variant="secondary"
							onClick={() => setValue("The release is ready.")}
						>
							Reset update
						</Button>
						<Button type="button" variant="secondary" onClick={() => textareaRef.current?.focus()}>
							Edit update
						</Button>
					</Stack>
					<output aria-label="Submitted update">{submitted}</output>
				</Stack>
			</Form>
		);
	},
};
