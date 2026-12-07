import type { Meta, StoryObj } from "@storybook/react-vite";
import x from "@stylexjs/atoms";
import * as stylex from "@stylexjs/stylex";
import { IconError } from "fyicons";
import { Field, type FieldRootProps } from "@/components/field/field";
import { fieldStyles } from "@/components/field/field.stylex";
import { Label } from "@/components/label/label";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import {
	NumberField,
	type NumberFieldControlProps,
	type NumberFieldRootProps,
} from "./number-field";

type PlaygroundArgs = NumberFieldRootProps &
	Pick<NumberFieldControlProps, "inputWidth"> & {
		_label: string;
		_description: string;
		_error: string;
	};

const meta = {
	title: "Components/Number field",
	component: NumberField.Root,
	args: {
		_label: "Seats",
		_description: "Choose how many people can access this workspace.",
		_error: "",
		defaultValue: 8,
		disabled: false,
		min: 1,
		max: 100,
		readOnly: false,
		required: false,
		step: 1,
		size: "md",
		inputWidth: "12rem",
	},
	argTypes: {
		size: { control: "inline-radio", options: ["sm", "md", "lg"] },
		inputWidth: {
			control: "text",
			description: 'Use "fill" or any CSS width such as "10ch" or "80px".',
		},
	},
	parameters: {
		controls: {
			include: [
				"_label",
				"_description",
				"_error",
				"defaultValue",
				"disabled",
				"min",
				"max",
				"readOnly",
				"required",
				"step",
				"size",
				"inputWidth",
			],
		},
	},
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<PlaygroundArgs>;

/** Story fixture: a labeled, scrubbable number field. */
function Seats({
	label = "Seats",
	field,
	description,
	error,
	inputWidth,
	...props
}: NumberFieldRootProps & {
	label?: string;
	field?: FieldRootProps;
	description?: string;
	error?: string;
	inputWidth?: NumberFieldControlProps["inputWidth"];
}) {
	return (
		<Field.Root invalid={Boolean(error)} {...field}>
			<NumberField.Root {...props}>
				<NumberField.ScrubArea>
					<Label xstyle={x.cursor.inherit}>
						{label}
						{props.required && (
							<span aria-hidden {...stylex.props(fieldStyles.requiredIndicator)}>
								*
							</span>
						)}
					</Label>
				</NumberField.ScrubArea>
				<NumberField.Control inputWidth={inputWidth} />
			</NumberField.Root>
			{description && <Field.Description>{description}</Field.Description>}
			{error && (
				<Field.Error match>
					<IconError aria-hidden size="1em" />
					{error}
				</Field.Error>
			)}
		</Field.Root>
	);
}

export const Playground: Story = {
	render: ({ _label, _description, _error, ...props }) => (
		<Seats
			key={`${props.defaultValue}-${props.disabled}-${_error}-${props.readOnly}-${props.size}-${props.inputWidth}`}
			label={_label}
			description={_description}
			error={_error}
			field={{ disabled: props.disabled }}
			{...props}
		/>
	),
};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md", "lg"] as const).map((size) => (
				<Specimen key={size} label={size}>
					<Seats size={size} defaultValue={8} inputWidth="8rem" />
				</Specimen>
			))}
		</Specimens>
	),
};

const states: [string, Parameters<typeof Seats>[0]][] = [
	["Empty", { min: 1, max: 100 }],
	["Default", { defaultValue: 8, min: 1, max: 100 }],
	["Minimum", { defaultValue: 1, min: 1, max: 100 }],
	["Maximum", { defaultValue: 100, min: 1, max: 100 }],
	["Invalid", { defaultValue: 0, error: "Choose at least one seat." }],
	["Required", { defaultValue: 8, required: true }],
	["Read-only", { defaultValue: 8, readOnly: true, description: "Your plan fixes this limit." }],
	["Disabled", { defaultValue: 8, field: { disabled: true } }],
	[
		"Currency",
		{
			label: "Budget",
			defaultValue: 1250,
			min: 0,
			step: 50,
			inputWidth: "11rem",
			format: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
		},
	],
	[
		"Percent",
		{
			label: "Completion",
			defaultValue: 0.75,
			min: 0,
			max: 1,
			step: 0.05,
			inputWidth: "10rem",
			format: { style: "percent" },
		},
	],
];

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{states.map(([label, props]) => (
				<Specimen key={label} label={label}>
					<Seats {...props} />
				</Specimen>
			))}
		</Specimens>
	),
};
