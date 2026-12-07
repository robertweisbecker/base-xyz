import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { Button, Field, Fieldset, Form, Stack, type FieldRootProps } from "@/components";
import { ChoiceLabel } from "@/components/storybook/choice-label";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Checkbox, CheckboxGroup, type CheckboxProps } from "./checkbox";

type CheckboxStoryArgs = CheckboxProps & {
	_label: string;
	_description: string;
	_invalid: boolean;
};

const meta = {
	title: "Components/Checkbox",
	component: Checkbox,
	args: {
		_label: "Product updates",
		_description: "Receive news about features and improvements.",
		_invalid: false,
		defaultChecked: true,
		disabled: false,
		indeterminate: false,
		readOnly: false,
		required: false,
		size: "md",
	},
	argTypes: {
		"aria-invalid": { control: "boolean" },
		size: { control: "inline-radio", options: ["sm", "md"] },
	},
	parameters: {
		controls: {
			include: [
				"_label",
				"_description",
				"_invalid",
				"aria-invalid",
				"defaultChecked",
				"disabled",
				"indeterminate",
				"readOnly",
				"required",
				"size",
			],
		},
	},
} satisfies Meta<CheckboxStoryArgs>;

export default meta;
type Story = StoryObj<CheckboxStoryArgs>;

export const Playground: Story = {
	render: ({ _label, _description, _invalid, disabled, ...args }) => (
		<Field.Root disabled={disabled} invalid={_invalid}>
			<ChoiceLabel>
				<Checkbox
					data-testid="checkbox-playground-control"
					key={`${args.defaultChecked}-${args.indeterminate}`}
					{...args}
				/>
				{_label}
			</ChoiceLabel>
			{_description && <Field.Description>{_description}</Field.Description>}
		</Field.Root>
	),
};

const states: [string, CheckboxProps, FieldRootProps?][] = [
	["Unchecked", {}],
	["Checked", { defaultChecked: true }],
	["Indeterminate", { indeterminate: true }],
	["Disabled", {}, { disabled: true }],
	["Disabled, checked", { defaultChecked: true }, { disabled: true }],
	["Invalid", {}, { invalid: true }],
	["Invalid, checked", { defaultChecked: true }, { invalid: true }],
	["Read-only", { readOnly: true }],
	["Read-only, disabled", { readOnly: true }, { disabled: true }],
	["Read-only, checked", { defaultChecked: true, readOnly: true }],
	["Read-only, invalid", { readOnly: true }, { invalid: true }],
	["Read-only, invalid, checked", { defaultChecked: true, readOnly: true }, { invalid: true }],
	["Required", { required: true }],
];

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md"] as const).map((size) => (
				<Specimen key={size} label={size}>
					<Field.Root>
						<ChoiceLabel>
							<Checkbox size={size} defaultChecked />
							Product updates
						</ChoiceLabel>
					</Field.Root>
				</Specimen>
			))}
		</Specimens>
	),
};

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="States">
				<Stack gap={3}>
					{states.map(([label, props, root]) => (
						<Field.Root key={label} {...root}>
							<ChoiceLabel>
								<Checkbox {...props} />
								{label}
							</ChoiceLabel>
						</Field.Root>
					))}
				</Stack>
			</Specimen>
			<Specimen label="Standalone">
				<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
					<Checkbox aria-label="Select document" name="document" value="readme" />
					<Checkbox aria-label="Invalid selection" aria-invalid="true" defaultChecked />
					<Checkbox
						aria-label="Read-only invalid selection"
						aria-invalid="true"
						defaultChecked
						readOnly
					/>
				</Stack>
			</Specimen>
		</Specimens>
	),
};

const channels = [
	["email", "Email", "Receive account updates by email."],
	["push", "Push", "Receive notifications on this device."],
	["sms", "SMS", "Receive urgent alerts by text message."],
] as const;

export const Groups: Story = {
	parameters: { controls: { disable: true } },
	render: function Render() {
		const [permissions, setPermissions] = useState<string[]>(["view-dashboard"]);
		return (
			<Specimens>
				<Specimen label="With descriptions">
					<Fieldset.Root>
						<Fieldset.Legend>Notification methods</Fieldset.Legend>
						<Field.Root name="channels" mt={2}>
							<Field.Description>Choose all the ways we may contact you.</Field.Description>
							<CheckboxGroup defaultValue={["email", "push"]} aria-label="Notification methods">
								<Stack gap={3}>
									{channels.map(([value, label, description]) => (
										<Field.Item key={value}>
											<ChoiceLabel>
												<Checkbox value={value} />
												{label}
											</ChoiceLabel>
											<Field.Description>{description}</Field.Description>
										</Field.Item>
									))}
								</Stack>
							</CheckboxGroup>
						</Field.Root>
					</Fieldset.Root>
				</Specimen>
				<Specimen label="Parent selection">
					<Field.Root name="permissions">
						<CheckboxGroup
							aria-label="User permissions"
							value={permissions}
							onValueChange={setPermissions}
							allValues={["view-dashboard", "manage-users", "access-reports"]}
						>
							<Stack gap={3}>
								<ChoiceLabel>
									<Checkbox parent />
									User permissions
								</ChoiceLabel>
								<Stack gap={3} ps={6}>
									{["view-dashboard", "manage-users", "access-reports"].map((value) => (
										<ChoiceLabel key={value}>
											<Checkbox value={value} />
											{value.replace("-", " ")}
										</ChoiceLabel>
									))}
								</Stack>
							</Stack>
						</CheckboxGroup>
					</Field.Root>
				</Specimen>
			</Specimens>
		);
	},
};

export const Controlled: Story = {
	parameters: { controls: { disable: true } },
	render: function Render() {
		const [checked, setChecked] = useState(false);
		const [submitted, setSubmitted] = useState(false);
		const checkboxRef = useRef<HTMLElement>(null);
		return (
			<Form<{ agreement: boolean }> onFormSubmit={(values) => setSubmitted(values.agreement)}>
				<Stack gap={3}>
					<Field.Root name="agreement">
						<ChoiceLabel>
							<Checkbox
								ref={checkboxRef}
								checked={checked}
								onCheckedChange={setChecked}
								value="accepted"
								required
							/>
							Accept the workspace terms
						</ChoiceLabel>
						<Field.Error />
					</Field.Root>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						<Button type="submit">Continue</Button>
						<Button type="button" variant="secondary" onClick={() => setChecked(false)}>
							Clear selection
						</Button>
						<Button type="button" variant="secondary" onClick={() => checkboxRef.current?.focus()}>
							Focus agreement
						</Button>
					</Stack>
					<output aria-label="Agreement submitted">{String(submitted)}</output>
				</Stack>
			</Form>
		);
	},
};
