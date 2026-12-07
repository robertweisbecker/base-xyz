import { IconCheck } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stack } from "@/components/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { tokens } from "@/theme/tokens.stylex";
import { MeterGauge, type MeterGaugeSize } from "./meter-gauge";

const sizes = [16, 20, 32, 64, 128] as const satisfies readonly MeterGaugeSize[];

const meta = {
	title: "Components/MeterGauge",
	component: MeterGauge,
	args: {
		arc: "primary",
		label: "Storage used",
		showValue: true,
		size: 64,
		value: 64,
	},
	argTypes: {
		arc: { control: "inline-radio", options: ["primary", "equal"] },
		size: { control: "select", options: sizes },
		value: { control: { max: 100, min: 0, step: 1, type: "range" } },
	},
	parameters: { controls: { include: ["value", "size", "arc", "showValue", "label"] } },
} satisfies Meta<typeof MeterGauge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Sizes">
				<Stack align="center" gap={3} orientation="horizontal" wrap="wrap">
					{sizes.map((size) => (
						<MeterGauge aria-label={`${size} pixel gauge`} key={size} size={size} value={64} />
					))}
				</Stack>
			</Specimen>
			<Specimen label="Arc priority">
				<Stack align="center" gap={3} orientation="horizontal" wrap="wrap">
					<MeterGauge aria-label="Primary arc priority" size={64} value={50} />
					<MeterGauge arc="equal" aria-label="Equal arc priority" size={64} value={50} />
				</Stack>
			</Specimen>
			<Specimen label="Custom content">
				<MeterGauge
					aria-label="Quota available"
					fillColor={tokens["--fill-success"]}
					size={64}
					value={100}
				>
					<IconCheck width="1.5em" height="1.5em" />
				</MeterGauge>
			</Specimen>
		</Specimens>
	),
};
