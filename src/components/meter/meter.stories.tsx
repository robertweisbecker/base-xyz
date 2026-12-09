import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps } from "react";
import { Box } from "@/components/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Meter } from "./meter";

/** `display`: omitted renders the default value, `null` hides it, a string replaces it. */
type Example = ComponentProps<typeof Meter.Root> & { label: string; display?: string | null };

function MeterExample({ label, display, ...props }: Example) {
	return (
		<Meter.Root {...props}>
			<Meter.Label>{label}</Meter.Label>
			{display !== null && (
				<Meter.Value>{display === undefined ? undefined : () => display}</Meter.Value>
			)}
			<Meter.Track>
				<Meter.Indicator />
			</Meter.Track>
		</Meter.Root>
	);
}

function Examples({ examples }: { examples: readonly Example[] }) {
	return (
		<Specimens>
			{examples.map((example) => (
				<Specimen fill key={example.label} label={example.label}>
					<MeterExample {...example} />
				</Specimen>
			))}
		</Specimens>
	);
}

const meta = {
	title: "Components/Meter",
	component: Meter.Root,
	args: { value: 64, variant: "bar" },
	argTypes: { value: { control: { type: "range", min: 0, max: 100, step: 1 } } },
	parameters: { controls: { include: ["value", "min", "max", "low", "high", "optimum"] } },
	decorators: [
		(Story) => (
			<Box maxWidth="28rem" width="full">
				<Story />
			</Box>
		),
	],
	render: (args) => <MeterExample label="Storage used" {...args} />,
} satisfies Meta<typeof Meter.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { high: 80, low: 50, optimum: 20 } };

const confidence = { high: 2, low: 1, optimum: 3, max: 3, variant: "segmented" } as const;
const storage = { high: 80, low: 50, max: 100, optimum: 20 } as const;

export const Variants: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Examples
			examples={[
				{ label: "Storage used", value: 64 },
				{
					...confidence,
					"aria-valuetext": "High confidence",
					display: null,
					label: "High confidence",
					value: 3,
				},
				{
					...confidence,
					"aria-valuetext": "Needs review",
					display: "Needs review",
					label: "Switch to vanilla_madagascar",
					value: 2,
				},
				{
					...confidence,
					"aria-valuetext": "No signal",
					display: "No signal",
					label: "Full restock across every SKU",
					value: 0,
				},
			]}
		/>
	),
};

export const RangesAndThresholds: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Examples
			examples={[
				{ label: "Empty range", value: 0 },
				{
					"aria-valuetext": "18 of 25 seats used",
					display: "18 of 25",
					label: "Seats in use",
					max: 25,
					value: 18,
				},
				{ ...storage, label: "Healthy storage use", value: 35 },
				{ ...storage, label: "Storage use approaching capacity", value: 65 },
				{ ...storage, label: "Storage use over threshold", value: 90 },
				{ label: "Full range", value: 100 },
			]}
		/>
	),
};
