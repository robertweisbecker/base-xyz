import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { Button } from "@/components/button/button";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { MathExpressionField, type MathExpressionFieldProps } from "./math-expression-field";

const meta = {
	title: "Experimental/Math expression field",
	args: {
		label: "Amount",
		description: "Type an expression such as 100 / 5.",
		defaultValue: 12,
		required: false,
		disabled: false,
		readOnly: false,
		error: "",
		prefix: "W",
		inputMode: "decimal",
	},
	argTypes: {
		min: { control: "number" },
		max: { control: "number" },
		prefix: { control: "text" },
		inputMode: { control: "inline-radio", options: ["decimal", "numeric", "text"] },
	},
	parameters: {
		controls: {
			include: [
				"label",
				"description",
				"defaultValue",
				"min",
				"max",
				"required",
				"disabled",
				"readOnly",
				"error",
				"prefix",
				"inputMode",
			],
		},
	},
} satisfies Meta<MathExpressionFieldProps>;

export default meta;
type Story = StoryObj<MathExpressionFieldProps>;

export const Playground: Story = {
	render: ({ error, prefix, ...args }) => (
		<MathExpressionField
			key={JSON.stringify(args)}
			{...args}
			error={error || undefined}
			prefix={prefix || undefined}
		/>
	),
};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Evaluates on blur or Enter">
				<MathExpressionField
					label="Amount"
					prefix="W"
					defaultValue={12}
					description="Type an expression such as 100 / 5."
				/>
			</Specimen>
			<Specimen label="Clamped between 0 and 50">
				<MathExpressionField label="Clamped amount" prefix="H" defaultValue={10} min={0} max={50} />
			</Specimen>
			<Specimen label="Required">
				<MathExpressionField label="Required amount" prefix="X" defaultValue={5} required />
			</Specimen>
			<Specimen label="Read-only and disabled">
				<Stack gap={3}>
					<MathExpressionField label="Read-only" prefix="Y" defaultValue={20} readOnly />
					<MathExpressionField label="Disabled" prefix="Y" defaultValue={20} disabled />
				</Stack>
			</Specimen>
			<Specimen label="Form submission">
				<FormExample />
			</Specimen>
			<Specimen label="Controlled with external updates">
				<ControlledExample />
			</Specimen>
		</Specimens>
	),
};

function FormExample() {
	const [submitted, setSubmitted] = useState("Not submitted");
	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				const data = new FormData(event.currentTarget);
				setSubmitted(
					`Submitted: ${data.get("quantity")}; locked ${data.get("locked") ?? "omitted"}`,
				);
			}}
			onReset={() => setSubmitted("Not submitted")}
		>
			<Stack gap={3} align="start">
				<MathExpressionField label="Quantity" prefix="W" name="quantity" defaultValue={4} />
				<MathExpressionField
					label="Locked quantity"
					prefix="Y"
					name="locked"
					defaultValue={9}
					disabled
				/>
				<Button type="submit">Submit</Button>
				<Button type="reset">Reset</Button>
				<Text size="1" color="muted">
					{submitted}
				</Text>
			</Stack>
		</form>
	);
}

function ControlledExample() {
	const [value, setValue] = useState<number | null>(10);
	const [commits, setCommits] = useState(0);
	const [tick, setTick] = useState(0);
	useEffect(() => {
		const interval = setInterval(() => setTick((current) => current + 1), 700);
		return () => clearInterval(interval);
	}, []);
	return (
		<Stack gap={3} align="start">
			<Text size="1" color="muted">{`Tick: ${tick}; commits: ${commits}`}</Text>
			<MathExpressionField
				label="Controlled amount"
				prefix="W"
				value={value}
				onValueCommitted={(next) => {
					setValue(next);
					setCommits((current) => current + 1);
				}}
			/>
			<Button onClick={() => setValue(42)}>Set to 42</Button>
		</Stack>
	);
}
