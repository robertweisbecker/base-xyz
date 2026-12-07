import { IconShieldCheck, IconUser } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Fragment, useState, type ReactNode } from "react";
import { Button } from "@/components/button/button";
import { Box, Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import {
	Stepper,
	type StepperOrientation,
	type StepperRootProps,
	type StepperStatus,
	type StepperStepProps,
	type StepperValue,
} from "./stepper";

type StepData = Omit<StepperStepProps, "children"> & {
	title: string;
	description: string;
	marker?: ReactNode;
	panel?: string;
};

/** Returns the steps as direct List children so Stepper can count them for heading widths. */
function renderSteps(steps: readonly StepData[]) {
	return steps.map(({ title, description, marker, panel: _panel, ...step }, index) => (
		<Stepper.Step key={step.value} {...step}>
			<Stepper.Marker>{marker ?? index + 1}</Stepper.Marker>
			<Stepper.Heading>
				<Stepper.Title>{title}</Stepper.Title>
				<Stepper.Description>{description}</Stepper.Description>
			</Stepper.Heading>
		</Stepper.Step>
	));
}

function Panels({ steps }: { steps: readonly StepData[] }) {
	return (
		<Stepper.Content>
			{steps.map((step) => (
				<Stepper.Panel key={step.value} value={step.value}>
					{step.panel}
				</Stepper.Panel>
			))}
		</Stepper.Content>
	);
}

function Example({
	label,
	steps,
	...props
}: StepperRootProps & { label: string; steps: readonly StepData[] }) {
	return (
		<Stepper.Root {...props}>
			<Stepper.List aria-label={label}>{renderSteps(steps)}</Stepper.List>
			<Panels steps={steps} />
		</Stepper.Root>
	);
}

const accountSteps = [
	{
		value: "profile",
		title: "Profile",
		description: "Add your personal details.",
		status: "completed",
		panel: "Enter the name and contact details that should appear on the account.",
	},
	{
		value: "security",
		title: "Security",
		description: "Choose authentication options.",
		panel: "Select a password and a second factor before continuing.",
	},
	{
		value: "billing",
		title: "Billing",
		description: "Add a payment method.",
		panel: "Choose how this workspace will be billed.",
	},
] as const satisfies readonly StepData[];

const markerOptions = {
	Number: null,
	Profile: <IconUser size="1em" aria-hidden />,
	Security: <IconShieldCheck size="1em" aria-hidden />,
};

type StepperPlaygroundArgs = {
	_completeOnVisit: boolean;
	_locked: boolean;
	_marker: ReactNode;
	_status: StepperStatus;
	defaultValue: StepperValue;
	orientation: StepperOrientation;
};

const meta = {
	title: "Components/Stepper",
	component: Stepper.Root,
	args: {
		_completeOnVisit: false,
		_locked: false,
		_marker: null,
		_status: "incomplete",
		defaultValue: "profile",
		orientation: "horizontal",
	},
	argTypes: {
		_completeOnVisit: {
			description:
				"Stepper.Step.completeOnVisit optionally displays a visited step as completed. It does not validate data or authorize progression.",
		},
		_marker: { control: "select", mapping: markerOptions, options: Object.keys(markerOptions) },
		_status: { control: "inline-radio", options: ["incomplete", "completed", "invalid"] },
		defaultValue: { control: "select", options: ["profile", "security", "billing"] },
		orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
	},
	parameters: {
		docs: {
			description: {
				component:
					"Stepper owns step navigation and status presentation. Consumers own validation, authoritative task completion, locking, persistence, and async policy. Use Stepper.Step.completeOnVisit for optional visit-based completion presentation, such as an informational guide.",
			},
		},
		controls: {
			include: ["defaultValue", "orientation", "_status", "_locked", "_completeOnVisit", "_marker"],
		},
	},
	decorators: [
		(Story) => (
			<Box maxWidth="48rem" width="100%">
				<Story />
			</Box>
		),
	],
} satisfies Meta<StepperPlaygroundArgs>;

export default meta;
type Story = StoryObj<StepperPlaygroundArgs>;

export const Playground: Story = {
	render: (args) => {
		const [profile, security, billing] = accountSteps;
		const completeOnVisit = args._completeOnVisit;
		return (
			<Example
				key={`${args.defaultValue}-${args.orientation}`}
				defaultValue={args.defaultValue}
				label="Account setup progress"
				orientation={args.orientation}
				steps={[
					{ ...profile, completeOnVisit },
					{ ...security, completeOnVisit, marker: args._marker, status: args._status },
					{ ...billing, completeOnVisit, disabled: args._locked },
				]}
			/>
		);
	},
};

export const Orientations: Story = {
	parameters: { controls: { disable: true } },
	render: () => {
		const [profile, security, billing] = accountSteps;
		const steps = [
			profile,
			{ ...security, marker: <IconShieldCheck size="1em" aria-hidden /> },
			billing,
		];
		return (
			<Specimens>
				<Specimen fill label="Horizontal">
					<Box data-testid="horizontal-stepper" minWidth={0}>
						<Example defaultValue="profile" label="Account setup progress" steps={steps} />
					</Box>
				</Specimen>
				<Specimen fill label="Two steps">
					<Box data-testid="two-step-stepper" minWidth={0}>
						<Example
							defaultValue="profile"
							label="Two-step setup"
							steps={[
								{ ...profile, status: "incomplete" },
								{
									...billing,
									title: "Billing and invoices",
									description: "Choose how this workspace will be billed going forward.",
								},
							]}
						/>
					</Box>
				</Specimen>
				<Specimen fill label="Vertical">
					<Box data-testid="vertical-stepper" minWidth={0}>
						<Example
							defaultValue="security"
							label="Account setup progress"
							orientation="vertical"
							steps={steps}
						/>
					</Box>
				</Specimen>
			</Specimens>
		);
	},
};

const verificationSteps = [
	{
		value: "account",
		title: "Account",
		description: "Saved contact details.",
		status: "completed",
		panel: "Account details are complete.",
	},
	{
		value: "review",
		title: "Review submitted account information",
		description: "Confirm the submitted information matches the saved account profile.",
		panel: "Review the submitted profile before continuing.",
	},
	{
		value: "billing",
		title: "Billing",
		description: "Not started yet.",
		panel: "Billing is still incomplete.",
	},
	{
		value: "documents",
		title: "Supporting documents checklist",
		description: "A required document is missing from the verification packet.",
		status: "invalid",
		panel: "Upload the missing identity document.",
	},
	{
		value: "finish",
		title: "Finish",
		description: "Unlocks after billing is complete.",
		disabled: true,
		panel: "This step stays locked until billing is complete.",
	},
] as const satisfies readonly StepData[];

const guideSteps = [
	{
		value: "overview",
		title: "Overview",
		description: "Read the workspace overview.",
		completeOnVisit: true,
		panel: "This guide step displays as completed when opened.",
	},
	{
		value: "permissions",
		title: "Permissions",
		description: "Review the required permissions.",
		completeOnVisit: true,
		panel: "Visiting this step does not confirm that permissions have been granted.",
	},
	{
		value: "done",
		title: "Done",
		description: "Finish the setup checklist.",
		completeOnVisit: true,
		panel: "The last informational step.",
	},
] as const satisfies readonly StepData[];

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen fill label="Completed, current, incomplete, invalid, and locked">
				<Box data-testid="states-stepper" minWidth={0}>
					<Example defaultValue="review" label="Verification progress" steps={verificationSteps} />
				</Box>
			</Specimen>
			<Specimen fill label="Informational steps display as completed on visit">
				<Box data-testid="complete-on-visit-stepper" minWidth={0}>
					<Stepper.Root defaultValue="overview">
						<Stepper.List aria-label="Guide progress">
							{/* Stepper counts steps through fragments. */}
							<Fragment>{renderSteps(guideSteps)}</Fragment>
						</Stepper.List>
						<Panels steps={guideSteps} />
					</Stepper.Root>
				</Box>
			</Specimen>
		</Specimens>
	),
};

function ControlledStepper() {
	const values = accountSteps.map((step) => step.value);
	const [value, setValue] = useState<StepperValue>(values[0]);
	const [billingLocked, setBillingLocked] = useState(true);
	const index = values.findIndex((candidate) => candidate === value);
	const previous = values[index - 1];
	const next = values[index + 1];
	const [profile, security, billing] = accountSteps;

	return (
		<Stack gap={4}>
			<Example
				label="Controlled account setup"
				onValueChange={(nextValue) => nextValue != null && setValue(nextValue)}
				steps={[profile, security, { ...billing, disabled: billingLocked }]}
				value={value}
			/>
			<Stack gap={2} orientation="horizontal">
				<Button
					data-testid="stepper-back"
					disabled={previous == null}
					onClick={() => previous && setValue(previous)}
					variant="secondary"
				>
					Back
				</Button>
				<Button
					data-testid="stepper-continue"
					disabled={next == null || (next === "billing" && billingLocked)}
					onClick={() => next && setValue(next)}
				>
					Continue
				</Button>
				<Button
					data-testid="stepper-toggle-billing"
					onClick={() => setBillingLocked((locked) => !locked)}
					variant="ghost"
				>
					{billingLocked ? "Unlock billing" : "Lock billing"}
				</Button>
			</Stack>
		</Stack>
	);
}

export const Controlled: Story = {
	parameters: { controls: { disable: true } },
	render: () => <ControlledStepper />,
};

const visitGuardSteps = [
	{ value: "profile", title: "Profile", description: "The accepted step.", completeOnVisit: true },
	{
		value: "security",
		title: "Security",
		description: "The rejected step.",
		completeOnVisit: true,
	},
] as const satisfies readonly StepData[];

export const VisitGuards: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen fill label="Canceled uncontrolled change">
				<Stepper.Root defaultValue="profile" onValueChange={(_, details) => details.cancel()}>
					<Stepper.List aria-label="Canceled visit guard">
						{renderSteps(visitGuardSteps)}
					</Stepper.List>
				</Stepper.Root>
			</Specimen>
			<Specimen fill label="Controlled value that ignores changes">
				<Stepper.Root onValueChange={() => {}} value="profile">
					<Stepper.List aria-label="Controlled visit guard">
						{renderSteps(visitGuardSteps)}
					</Stepper.List>
				</Stepper.Root>
			</Specimen>
		</Specimens>
	),
};
