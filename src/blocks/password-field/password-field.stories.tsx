import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ComponentProps } from "react";
import { Specimen, Specimens } from "@/components/storybook/specimen";

import { PasswordField } from "./password-field";

const meta = {
	title: "Blocks/Password field",
	component: PasswordField.Root,
	parameters: { controls: { disable: true } },
} satisfies Meta<typeof PasswordField.Root>;

export default meta;
type Story = StoryObj;

function Example({
	label,
	description,
	input,
	meter,
	...props
}: ComponentProps<typeof PasswordField.Root> & {
	label: string;
	description?: string;
	input?: ComponentProps<typeof PasswordField.Input>;
	meter?: boolean;
	"data-testid"?: string;
}) {
	return (
		<PasswordField.Root {...props}>
			<PasswordField.Label>{label}</PasswordField.Label>
			<PasswordField.Control>
				<PasswordField.Input {...input} />
				<PasswordField.Actions>
					<PasswordField.VisibilityToggle disabled={props.disabled} />
				</PasswordField.Actions>
			</PasswordField.Control>
			{description ? <PasswordField.Description>{description}</PasswordField.Description> : null}
			{meter ? <PasswordField.Meter requirements={[/.{8,}/, /[0-9]/, /[a-z]/, /[A-Z]/]} /> : null}
			{props.invalid ? (
				<PasswordField.Error>Use at least eight characters.</PasswordField.Error>
			) : null}
		</PasswordField.Root>
	);
}

function ControlledExample() {
	const [value, setValue] = useState("correct horse battery staple");
	const [visible, setVisible] = useState(false);
	return (
		<Example
			data-testid="controlled-password"
			label="API password"
			description="The value and visibility state are controlled by the caller."
			value={value}
			onValueChange={setValue}
			visible={visible}
			onVisibleChange={setVisible}
		/>
	);
}

const states: [string, ComponentProps<typeof Example>][] = [
	[
		"Sign in",
		{
			label: "Password",
			description: "Enter the password for your account.",
			input: { autoComplete: "current-password", placeholder: "Enter your password" },
		},
	],
	[
		"Password strength",
		{
			"data-testid": "uncontrolled-password",
			defaultValue: "Password",
			label: "Create a password",
			description: "Min. 8 characters with at least one of each: uppercase, lowercase, number.",
			input: { autoComplete: "new-password", placeholder: "Enter a password" },
			meter: true,
		},
	],
	["Filled", { label: "Password", defaultValue: "password123" }],
	[
		"Required",
		{
			label: "Account password",
			description: "Required to continue.",
			input: { placeholder: "Enter your password", required: true },
		},
	],
	[
		"Read-only",
		{ label: "Generated password", defaultValue: "secure-pass-4821", input: { readOnly: true } },
	],
	["Visible", { label: "Password", defaultValue: "password123", defaultVisible: true }],
	[
		"Disabled",
		{ label: "Password", defaultValue: "password123", disabled: true, input: { disabled: true } },
	],
	[
		"Invalid",
		{
			label: "New password",
			defaultValue: "short",
			invalid: true,
			input: { autoComplete: "new-password" },
		},
	],
];

export const Examples: Story = {
	render: () => (
		<Specimens>
			{states.slice(0, 2).map(([label, props]) => (
				<Specimen key={label} label={label} fill>
					<Example {...props} />
				</Specimen>
			))}
			<Specimen label="Controlled value and visibility" fill>
				<ControlledExample />
			</Specimen>
			{states.slice(2).map(([label, props]) => (
				<Specimen key={label} label={label} fill>
					<Example {...props} />
				</Specimen>
			))}
		</Specimens>
	),
};
