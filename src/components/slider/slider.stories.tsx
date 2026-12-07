import x from "@stylexjs/atoms";
import { Field } from "@/components/field/field";
import { Label } from "@/components/label/label";
import { Field as BaseField } from "@base-ui/react/field";
import {
	IconMinus,
	IconPlus,
	IconVolumeHigh,
	IconVolumeHighFill,
	IconVolumeLow,
	IconVolumeSlashFill,
} from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { IconButton } from "@/components/button/button";
import { Box } from "@/components/layout/layout";
import { NumberField } from "@/components/number-field/number-field";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Toggle } from "@/components/toggle/toggle";
import { Slider, type SliderRootProps } from "./slider";
type PlaygroundArgs = SliderRootProps<number> & {
	_label: string;
	_markers: boolean;
	_markerIncrement: number;
	_valuePlacement: "label" | "slider" | "none";
};

const meta = {
	title: "Components/Slider",
	args: {
		_label: "Volume",
		_markers: true,
		_markerIncrement: 25,
		_valuePlacement: "label",
		defaultValue: 65,
		disabled: false,
		max: 100,
		min: 0,
		orientation: "horizontal",
		size: "md",
		step: 5,
	},
	argTypes: {
		_label: { control: "text", name: "Label" },
		_markers: { control: "boolean", name: "Show markers" },
		_markerIncrement: {
			control: { min: 5, step: 5, type: "number" },
			description: "Value interval between markers; snaps to a multiple of Step.",
			name: "Marker increment",
		},
		_valuePlacement: {
			control: "inline-radio",
			name: "Value placement",
			options: ["label", "slider", "none"],
		},
		defaultValue: { control: { min: 0, max: 100, step: 5, type: "range" } },
		disabled: { control: "boolean" },
		max: { control: "number" },
		min: { control: "number" },
		orientation: {
			control: "inline-radio",
			options: ["horizontal", "vertical"],
		},
		size: {
			control: "inline-radio",
			options: ["sm", "md", "lg"],
		},
		step: { control: "number" },
	},
	parameters: {
		controls: {
			include: [
				"Label",
				"Show markers",
				"Marker increment",
				"Value placement",
				"defaultValue",
				"disabled",
				"max",
				"min",
				"orientation",
				"size",
				"step",
			],
		},
	},
	decorators: [
		(Story) => (
			<Box maxWidth="28rem">
				<Story />
			</Box>
		),
	],
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<PlaygroundArgs>;

export const Playground: Story = {
	render: ({ _label, _markers, _markerIncrement, _valuePlacement, ...args }) => (
		<Slider.Root
			key={`${args.defaultValue}-${args.disabled}-${args.orientation}-${args.size}-${args.step}`}
			{...args}
		>
			<Slider.Header>
				<Slider.Label>{_label}</Slider.Label>
				{_valuePlacement === "label" ? <Slider.Value>{renderPercent}</Slider.Value> : null}
			</Slider.Header>
			<Slider.Row>
				<Slider.Control
					markers={_markers ? { every: getMarkerFactor(_markerIncrement, args.step) } : false}
				>
					<Slider.Thumb />
				</Slider.Control>
				{_valuePlacement === "slider" ? <Slider.Value>{renderPercent}</Slider.Value> : null}
			</Slider.Row>
		</Slider.Root>
	),
};

export const MarkerDensity: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen fill label="Dense range">
				<Box data-testid="dense-slider">
					<Example label="Dense range" max={1} step={0.01} markers={{ every: 1 }} />
				</Box>
			</Specimen>
			<Specimen fill label="Normal range">
				<Box data-testid="normal-slider">
					<Example label="Normal range" step={10} markers />
				</Box>
			</Specimen>
		</Specimens>
	),
};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md", "lg"] as const).map((size) => (
				<Specimen fill key={size} label={size}>
					<Example
						label={`Size ${size}`}
						defaultValue={60}
						size={size}
						step={10}
						markers
						showValue
					/>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Options: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen fill label="Value beside label">
				<Example label="Brightness" defaultValue={45} step={5} showValue={renderPercent} />
			</Specimen>
			<Specimen fill label="Value beside slider">
				<Slider.Root defaultValue={7} max={10}>
					<Slider.Header>
						<Slider.Label>Intensity</Slider.Label>
					</Slider.Header>
					<Slider.Row>
						<Slider.Control markers={{ every: 2 }}>
							<Slider.Thumb />
						</Slider.Control>
						<Slider.Value />
					</Slider.Row>
				</Slider.Root>
			</Specimen>
			<Specimen fill label="Custom side content">
				<Slider.Root defaultValue={70} step={5}>
					<Slider.Header>
						<Slider.Label>Output volume</Slider.Label>
					</Slider.Header>
					<Slider.Row>
						<IconVolumeLow size="1em" aria-hidden />
						<Slider.Control>
							<Slider.Thumb />
						</Slider.Control>
						<IconVolumeHigh size="1em" aria-hidden />
					</Slider.Row>
				</Slider.Root>
			</Specimen>
			<Specimen fill label="Range">
				<Slider.Root defaultValue={[20, 75]} step={5} minStepsBetweenValues={2}>
					<Slider.Header>
						<Slider.Label>Price range</Slider.Label>
						<Slider.Value>{(_, [low, high]) => `$${low}–$${high}`}</Slider.Value>
					</Slider.Header>
					<Slider.Row>
						<Slider.Control markers={{ every: 4 }}>
							<Slider.Thumb index={0} aria-label="Minimum price" />
							<Slider.Thumb index={1} aria-label="Maximum price" />
						</Slider.Control>
					</Slider.Row>
				</Slider.Root>
			</Specimen>
			<Specimen label="Vertical">
				<Example
					label="Vertical value"
					defaultValue={40}
					orientation="vertical"
					step={10}
					markers
					showValue
				/>
			</Specimen>
		</Specimens>
	),
};

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen fill label="Default">
				<Example
					label="Interactive"
					defaultValue={35}
					step={5}
					markers={{ every: 2 }}
					showValue={renderPercent}
				/>
			</Specimen>
			<Specimen fill label="Invalid">
				<BaseField.Root invalid>
					<Example
						label="Outside the recommended range"
						defaultValue={50}
						step={5}
						markers={{ every: 2 }}
						showValue={renderPercent}
					/>
				</BaseField.Root>
			</Specimen>
			<Specimen fill label="Disabled">
				<Example
					label="Unavailable"
					defaultValue={65}
					disabled
					step={5}
					markers={{ every: 2 }}
					showValue={renderPercent}
				/>
			</Specimen>
		</Specimens>
	),
};

export const Controlled: Story = {
	parameters: { controls: { disable: true } },
	render: () => <ControlledExamples />,
};

function Example({
	label,
	markers = false,
	showValue = false,
	...props
}: SliderRootProps<number> & {
	label: string;
	markers?: boolean | { every: number };
	showValue?: boolean | ((formatted: readonly string[], values: readonly number[]) => string);
}) {
	return (
		<Slider.Root {...props}>
			<Slider.Header>
				<Slider.Label>{label}</Slider.Label>
				{showValue !== false && (
					<Slider.Value>{showValue === true ? undefined : showValue}</Slider.Value>
				)}
			</Slider.Header>
			<Slider.Row>
				<Slider.Control markers={markers}>
					<Slider.Thumb />
				</Slider.Control>
			</Slider.Row>
		</Slider.Root>
	);
}

function ControlledExamples() {
	const min = 0;
	const max = 100;
	const step = 5;
	const [numberValue, setNumberValue] = useState(45);
	const [presetValue, setPresetValue] = useState(35);
	const [incrementValue, setIncrementValue] = useState(50);

	return (
		<Specimens>
			<Specimen fill label="Number input">
				<Slider.Root
					max={max}
					min={min}
					onValueChange={setNumberValue}
					step={step}
					value={numberValue}
				>
					<Slider.Header>
						<Slider.Label>Opacity</Slider.Label>
					</Slider.Header>
					<Slider.Row xstyle={x.alignItems["flex-end"]}>
						<Slider.Control markers={{ every: 2 }}>
							<Slider.Thumb />
						</Slider.Control>
						<Field.Root>
							<NumberField.Root
								max={max}
								min={min}
								onValueChange={(value) => setNumberValue(value ?? min)}
								size="sm"
								step={step}
								value={numberValue}
							>
								<NumberField.ScrubArea>
									<Label xstyle={x.cursor.inherit}>Value</Label>
								</NumberField.ScrubArea>
								<NumberField.Control inputWidth="6ch" />
							</NumberField.Root>
						</Field.Root>
					</Slider.Row>
				</Slider.Root>
			</Specimen>
			<Specimen fill label="Minimum and maximum presets">
				<Slider.Root
					max={max}
					min={min}
					onValueChange={setPresetValue}
					step={step}
					value={presetValue}
				>
					<Slider.Header>
						<Slider.Label>Volume</Slider.Label>
						<Slider.Value>{renderPercent}</Slider.Value>
					</Slider.Header>
					<Slider.Row>
						<Toggle
							icon={<IconVolumeLow size="1em" aria-hidden />}
							label="Muted"
							pressedIcon={<IconVolumeSlashFill size="1em" aria-hidden />}
							onPressedChange={() => setPresetValue(min)}
							pressed={presetValue === min}
							variant="ghost"
						/>

						<Slider.Control markers={{ every: 2 }}>
							<Slider.Thumb />
						</Slider.Control>
						<Toggle
							icon={<IconVolumeHigh size="1em" aria-hidden />}
							label="Maximum"
							pressedIcon={<IconVolumeHighFill size="1em" aria-hidden />}
							onPressedChange={() => setPresetValue(max)}
							pressed={presetValue === max}
							variant="ghost"
						/>
					</Slider.Row>
				</Slider.Root>
			</Specimen>
			<Specimen fill label="Increment buttons">
				<Slider.Root
					max={max}
					min={min}
					onValueChange={setIncrementValue}
					step={step}
					value={incrementValue}
				>
					<Slider.Header>
						<Slider.Label>Zoom</Slider.Label>
						<Slider.Value>{renderPercent}</Slider.Value>
					</Slider.Header>
					<Slider.Row>
						<IconButton
							disabled={incrementValue === min}
							icon={<IconMinus size="1em" aria-hidden />}
							label="Decrease zoom"
							onClick={() => setIncrementValue((value) => Math.max(min, value - step))}
							size="xs"
							tooltip={false}
							shape="circle"
							variant="secondary"
						/>
						<Slider.Control markers={{ every: 2 }}>
							<Slider.Thumb />
						</Slider.Control>
						<IconButton
							disabled={incrementValue === max}
							icon={<IconPlus size="1em" aria-hidden />}
							label="Increase zoom"
							onClick={() => setIncrementValue((value) => Math.min(max, value + step))}
							size="xs"
							tooltip={false}
							shape="circle"
							variant="secondary"
						/>
					</Slider.Row>
				</Slider.Root>
			</Specimen>
		</Specimens>
	);
}

function renderPercent(_formattedValues: readonly string[], values: readonly number[]) {
	return `${values[0]}%`;
}

function getMarkerFactor(increment: number, step = 1) {
	return step > 0 ? Math.max(1, Math.round(increment / step)) : 1;
}
