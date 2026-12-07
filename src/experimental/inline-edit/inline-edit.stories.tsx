import { Field } from "@base-ui/react/field";
import type { Meta, StoryObj } from "@storybook/react-vite";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";
import { fieldStyles } from "@/components/field/field.stylex";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { InlineEdit, type InlineEditRootProps } from "./inline-edit";

type DemoProps = Omit<InlineEditRootProps, "children"> & {
	initialValue: string;
	inputReadOnly?: boolean;
	showActions?: boolean;
};
type Args = Omit<DemoProps, "initialValue"> & { _value: string };

const meta = {
	title: "Experimental/Inline edit",
	args: {
		_value: "Roadmap title",
		showActions: true,
		color: "inherit",
		confirmOnBlur: true,
		confirmOnEnter: true,
		defaultEditing: false,
		disabled: false,
	},
	argTypes: {
		_value: { name: "Value" },
		color: {
			control: "select",
			options: ["inherit", "default", "muted", "subtle", "accent", "success", "warning", "error"],
		},
		fontFamily: { control: "inline-radio", options: [undefined, "sans", "serif", "mono"] },
		fontWeight: {
			control: "select",
			options: [undefined, "regular", "medium", "semibold", "bold"],
		},
		size: { control: "select", options: [undefined, "1", "2", "3", "4", "5", "6", "7", "8", "9"] },
	},
	parameters: {
		controls: {
			include: [
				"_value",
				"defaultEditing",
				"disabled",
				"confirmOnBlur",
				"confirmOnEnter",
				"showActions",
				"color",
				"fontFamily",
				"fontWeight",
				"size",
			],
		},
	},
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {
	render: ({ _value, ...props }) => (
		<Demo key={`${_value}-${props.defaultEditing}`} initialValue={_value} {...props} />
	),
};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Explicit actions">
				<Demo initialValue="Q4 launch plan" showActions />
			</Specimen>
			<Specimen label="Enter confirms, Escape cancels">
				<Demo initialValue="Product requirements" confirmOnEnter />
			</Specimen>
			<Specimen label="Blur confirms after focus leaves the whole editor">
				<Demo initialValue="Customer research" confirmOnBlur showActions />
			</Specimen>
			<Specimen label="Inherits the surrounding typography when no text styles are provided">
				<Text render={<span />} size="4" fontFamily="serif" fontWeight="semibold" color="accent">
					Project: <Demo initialValue="Odyssey" confirmOnEnter />
				</Text>
			</Specimen>
			<Specimen label="Accepts the same text styles as Text, shown beside a Text reference">
				{typographyExamples.map(([value, typography]) => (
					<span key={value}>
						<Text render={<span />} {...typography}>
							{value}
						</Text>{" "}
						<Demo initialValue={value} confirmOnEnter {...typography} />
					</span>
				))}
			</Specimen>
			<Specimen label="Idle value remains part of a sentence">
				<Text render={<span />} size="2">
					Assigned to <Demo initialValue="Morgan Li" confirmOnEnter /> for review.
				</Text>
			</Specimen>
		</Specimens>
	),
};

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Disabled">
				<Demo initialValue="Archived project" disabled showActions />
			</Specimen>
			<Specimen label="Read only">
				<Demo initialValue="Published" inputReadOnly defaultEditing showActions />
			</Specimen>
			<Specimen label="Required and invalid state owned by Base UI Field">
				<FieldDemo />
			</Specimen>
			<Specimen label="Async settlement">
				<AsyncDemo />
			</Specimen>
		</Specimens>
	),
};

const typographyExamples: [
	string,
	Pick<
		InlineEditRootProps,
		"color" | "fontFamily" | "fontWeight" | "size" | "tabular" | "truncate" | "wrap"
	>,
][] = [
	[
		"INV-00482",
		{ color: "muted", fontFamily: "mono", fontWeight: "medium", size: "3", tabular: true },
	],
	["Odyssey", { color: "accent", fontFamily: "serif", fontWeight: "semibold", size: "4" }],
	["A longer project name that can wrap naturally", { size: "2", wrap: "balance" }],
	[
		"A long identifier that truncates in constrained layouts",
		{ fontFamily: "mono", size: "2", truncate: true },
	],
];

function Demo({ initialValue, inputReadOnly, showActions, ...props }: DemoProps) {
	const [value, setValue] = useState(initialValue);
	const [draft, setDraft] = useState(initialValue);
	return (
		<InlineEdit.Root
			{...props}
			onEditingChange={(_, { reason }) => reason !== "confirm" && setDraft(value)}
			onConfirm={() => setValue(draft)}
		>
			<InlineEdit.Value label={`Edit ${value}`}>{value}</InlineEdit.Value>
			<InlineEdit.Input
				aria-label="Editable value"
				readOnly={inputReadOnly}
				value={draft}
				onChange={(event) => setDraft(event.target.value)}
			/>
			{showActions && (
				<InlineEdit.Actions>
					<InlineEdit.Confirm />
					<InlineEdit.Cancel />
				</InlineEdit.Actions>
			)}
		</InlineEdit.Root>
	);
}

function AsyncDemo() {
	const [value, setValue] = useState("Quarterly report");
	const [draft, setDraft] = useState(value);
	const [rejectNext, setRejectNext] = useState(false);
	const [status, setStatus] = useState("Ready");
	return (
		<Stack gap={3} align="start">
			<InlineEdit.Root
				confirmOnBlur={false}
				confirmOnEnter
				onEditingChange={(_, { reason }) => reason !== "confirm" && setDraft(value)}
				onConfirm={async () => {
					setStatus("Saving…");
					await new Promise((resolve) => setTimeout(resolve, 700));
					if (rejectNext) throw new Error("Example rejection");
					setValue(draft);
					setStatus("Saved");
				}}
				onConfirmError={() => setStatus("Could not save; the editor remains open")}
			>
				<InlineEdit.Value label={`Edit ${value}`}>{value}</InlineEdit.Value>
				<InlineEdit.Input
					aria-label="Report name"
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
				/>
				<InlineEdit.Actions>
					<InlineEdit.Confirm />
					<InlineEdit.Cancel />
				</InlineEdit.Actions>
			</InlineEdit.Root>
			<label>
				<input
					type="checkbox"
					checked={rejectNext}
					onChange={(event) => setRejectNext(event.target.checked)}
				/>{" "}
				Reject next save
			</label>
			<Text size="1" color="muted" aria-live="polite">
				{status}
			</Text>
		</Stack>
	);
}

function FieldDemo() {
	const [value, setValue] = useState("x");
	const [draft, setDraft] = useState(value);
	return (
		<Field.Root invalid {...stylex.props(fieldStyles.root)}>
			<Field.Label {...stylex.props(fieldStyles.label)}>Workspace slug</Field.Label>
			<InlineEdit.Root
				defaultEditing
				onConfirm={() => setValue(draft)}
				onEditingChange={(_, { reason }) => reason !== "confirm" && setDraft(value)}
			>
				<InlineEdit.Value label={`Edit workspace slug ${value}`}>{value}</InlineEdit.Value>
				<InlineEdit.Input
					required
					minLength={3}
					aria-invalid
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
				/>
				<InlineEdit.Actions>
					<InlineEdit.Confirm />
					<InlineEdit.Cancel />
				</InlineEdit.Actions>
			</InlineEdit.Root>
			<Field.Description {...stylex.props(fieldStyles.description)}>
				Use at least three characters.
			</Field.Description>
			<Field.Error match {...stylex.props(fieldStyles.error)}>
				Workspace slug is too short.
			</Field.Error>
		</Field.Root>
	);
}
