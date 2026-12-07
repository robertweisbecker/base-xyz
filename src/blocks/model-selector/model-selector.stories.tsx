import { IconDotsTriangle } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button, type ButtonVariant } from "@/components";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";

import { ModelSelector, type ModelSelectorGroup, type ModelSelectorValue } from "./model-selector";
import {
	exampleDefaultValue,
	exampleEffortOptions,
	exampleModelGroups,
	exampleSpeedOptions,
} from "./model-selector.examples";

const meta = {
	title: "Blocks/AI/Model selector",
	parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const samples: [
	string,
	readonly ModelSelectorGroup[],
	ModelSelectorValue,
	ButtonVariant,
	boolean?,
][] = [
	["Brand icons", exampleModelGroups, exampleDefaultValue, "secondary"],
	[
		"Fallback icons",
		exampleModelGroups.map((group) => ({
			...group,
			options: group.options.map((option) => ({
				...option,
				icon: <IconDotsTriangle size="1em" aria-hidden />,
			})),
		})),
		{ model: "claude-fable-5", effort: "Medium", speed: "Default" },
		"neutral",
	],
	[
		"No icons",
		[
			{
				id: "other",
				label: "Other models",
				options: [
					{
						value: "composer-2-5",
						label: "Composer 2.5",
						description: "Editor-native agent model",
					},
					{
						value: "grok-4-5",
						label: "Grok 4.5",
						description: "Agentic coding and workflow model",
					},
					{ value: "kimi-k2-6", label: "Kimi K2.6", description: "Multimodal agent model" },
					{
						value: "gemini-3-6-flash",
						label: "Gemini 3.6 Flash",
						description: "Efficient agentic multimodal model",
					},
				],
			},
		],
		{ model: "composer-2-5", effort: "Medium", speed: "Default" },
		"secondary",
	],
	[
		"Effort hidden",
		exampleModelGroups,
		{ model: "gpt-5.6-terra", effort: "High", speed: "Default" },
		"secondary",
		false,
	],
];

export const Examples: Story = {
	render: () => (
		<Specimens>
			{samples.map(([label, groups, defaultValue, variant, showEffort]) => (
				<Specimen key={label} label={label}>
					<ModelSelector.Root
						groups={groups}
						effortOptions={exampleEffortOptions}
						speedOptions={exampleSpeedOptions}
						defaultValue={defaultValue}
					>
						<ModelSelector.Trigger showEffort={showEffort} size="md" variant={variant} />
						<ModelSelector.Popup />
					</ModelSelector.Root>
				</Specimen>
			))}
		</Specimens>
	),
};

export const NormalizationRegression: Story = {
	render: () => <NormalizationRegressionFixture />,
};

function NormalizationRegressionFixture() {
	const [dynamicGroups, setDynamicGroups] =
		useState<readonly ModelSelectorGroup[]>(regressionModelGroups);
	const [dynamicEvents, setDynamicEvents] = useState<RegressionEvent[]>([]);

	function removeSelectedModel() {
		setDynamicGroups((groups) =>
			groups.map((group) => ({
				...group,
				options: group.options.filter((option) => option.value !== "model-beta"),
			})),
		);
	}

	return (
		<Specimens>
			<NormalizationCase
				label="Controlled invalid model"
				statusTestId="controlled-status"
				triggerTestId="controlled-trigger"
				value={{ model: "removed-model", effort: "Medium", speed: "Default" }}
			/>
			<NormalizationCase
				label="Uncontrolled invalid default"
				statusTestId="uncontrolled-status"
				triggerTestId="uncontrolled-trigger"
				defaultValue={{ model: "removed-model", effort: "Medium", speed: "Default" }}
			/>
			<Specimen label="Dynamic model removal">
				<Button data-testid="dynamic-remove-model" onClick={removeSelectedModel}>
					Remove selected model
				</Button>
				<ModelSelector.Root
					groups={dynamicGroups}
					effortOptions={regressionEffortOptions}
					speedOptions={regressionSpeedOptions}
					defaultValue={{ model: "model-beta", effort: "Medium", speed: "Default" }}
					onValueChange={(value, details) =>
						setDynamicEvents((events) => [...events, { value, reason: details.reason }])
					}
				>
					<ModelSelector.Trigger
						aria-label="Dynamic model removal selector"
						data-testid="dynamic-trigger"
					/>
					<ModelSelector.Popup />
				</ModelSelector.Root>
				<RegressionStatus testId="dynamic-status" events={dynamicEvents} />
			</Specimen>
		</Specimens>
	);
}

function NormalizationCase({
	defaultValue,
	label,
	statusTestId,
	triggerTestId,
	value,
}: {
	defaultValue?: ModelSelectorValue;
	label: string;
	statusTestId: string;
	triggerTestId: string;
	value?: ModelSelectorValue;
}) {
	const [events, setEvents] = useState<RegressionEvent[]>([]);
	return (
		<Specimen label={label}>
			<ModelSelector.Root
				groups={emptyFirstGroupModelGroups}
				effortOptions={regressionEffortOptions}
				speedOptions={regressionSpeedOptions}
				defaultValue={defaultValue ?? { model: "model-alpha", effort: "Medium", speed: "Default" }}
				value={value}
				onValueChange={(nextValue, details) =>
					setEvents((current) => [...current, { value: nextValue, reason: details.reason }])
				}
			>
				<ModelSelector.Trigger aria-label={`${label} selector`} data-testid={triggerTestId} />
				<ModelSelector.Popup />
			</ModelSelector.Root>
			<RegressionStatus testId={statusTestId} events={events} />
		</Specimen>
	);
}

type RegressionEvent = { value: ModelSelectorValue; reason: string };

function RegressionStatus({
	events,
	testId,
}: {
	events: readonly RegressionEvent[];
	testId: string;
}) {
	const latest = events.at(-1);
	return (
		<Text
			aria-live="polite"
			data-effort={latest?.value.effort ?? ""}
			data-event-count={events.length}
			data-model={latest?.value.model ?? ""}
			data-reason={latest?.reason ?? ""}
			data-speed={latest?.value.speed ?? ""}
			data-testid={testId}
		>
			{`${events.length}|${latest?.value.model ?? ""}|${latest?.value.effort ?? ""}|${latest?.value.speed ?? ""}|${latest?.reason ?? ""}`}
		</Text>
	);
}

const regressionModelGroups = [
	{
		id: "regression-models",
		label: "Regression models",
		options: [
			{ value: "model-alpha", label: "Alpha" },
			{ value: "model-beta", label: "Beta" },
		],
	},
] satisfies readonly ModelSelectorGroup[];

const emptyFirstGroupModelGroups = [
	{ id: "empty", label: "Empty group", options: [] },
	...regressionModelGroups,
] satisfies readonly ModelSelectorGroup[];

const regressionEffortOptions = ["Low", "Medium", "High"] as const;
const regressionSpeedOptions = ["Default", "Fast"] as const;
