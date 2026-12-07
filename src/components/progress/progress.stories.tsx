import type { Meta, StoryObj } from "@storybook/react-vite";
import x from "@stylexjs/atoms";
import { useEffect, useState } from "react";
import { Button } from "@/components/button/button";
import { Box, Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Progress } from "./progress";

function Example({
	label,
	value,
	valueText,
}: {
	label: string;
	value: number | null;
	valueText?: string;
}) {
	return (
		<Progress.Root aria-valuetext={value === null ? label : undefined} value={value}>
			<Progress.Label>{label}</Progress.Label>
			<Progress.Value>{valueText === undefined ? undefined : () => valueText}</Progress.Value>
			<Progress.Track>
				<Progress.Indicator />
			</Progress.Track>
		</Progress.Root>
	);
}

const phaseLabels = new Map<number | null, string>([
	[null, "Preparing workspace"],
	[100, "Workspace ready"],
]);

function SimulatedProgress() {
	const [value, setValue] = useState<number | null>(null);

	useEffect(() => {
		if (value === 100) return;
		const timeout = window.setTimeout(
			() =>
				setValue((v) =>
					v === null ? 20 : Math.min(100, v + Math.max(1, Math.round(Math.random() * 25))),
				),
			1000,
		);
		return () => window.clearTimeout(timeout);
	}, [value]);

	return (
		<Stack gap={2}>
			<Example
				label={phaseLabels.get(value) ?? "Processing workspace"}
				value={value}
				valueText={value === null ? "In progress" : undefined}
			/>
			<Button
				onClick={() => setValue(null)}
				size="sm"
				variant="secondary"
				xstyle={x.width["fit-content"]}
			>
				Restart
			</Button>
		</Stack>
	);
}

const meta = {
	title: "Components/Progress",
	component: Progress.Root,
	args: { value: 64 },
	argTypes: { value: { control: { type: "number", min: 0, max: 100, step: 1 } } },
	parameters: { controls: { include: ["value"] } },
	decorators: [
		(Story) => (
			<Box maxWidth="28rem" width="100%">
				<Story />
			</Box>
		),
	],
	render: (args) => (
		<Progress.Root {...args}>
			<Progress.Label>Indexing project</Progress.Label>
			<Progress.Value />
			<Progress.Track>
				<Progress.Indicator />
			</Progress.Track>
		</Progress.Root>
	),
} satisfies Meta<typeof Progress.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen fill label="Determinate">
				<Example label="Uploading design assets" value={42} />
			</Specimen>
			<Specimen fill label="Indeterminate">
				<Example label="Preparing workspace" value={null} valueText="Initializing…" />
			</Specimen>
			<Specimen fill label="Complete">
				<Example label="Workspace ready" value={100} />
			</Specimen>
			<Specimen fill label="Simulated states">
				<SimulatedProgress />
			</Specimen>
		</Specimens>
	),
};
