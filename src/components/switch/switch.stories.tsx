import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { Button, Field, Form, Label, Stack } from "@/components";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Switch, type SwitchProps } from "./switch";

type SwitchStoryArgs = SwitchProps & { _label: string; _description: string; _invalid: boolean };

const meta = {
	title: "Components/Switch",
	component: Switch,
	args: {
		_label: "Weekly summary",
		_description: "Receive a short digest every Friday.",
		_invalid: false,
		defaultChecked: true,
		disabled: false,
		readOnly: false,
		required: false,
		size: "md",
	},
	argTypes: {
		"aria-invalid": { control: "boolean" },
		size: { control: "inline-radio", options: ["sm", "md", "lg"] },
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
				"readOnly",
				"required",
				"size",
			],
		},
	},
} satisfies Meta<SwitchStoryArgs>;

export default meta;
type Story = StoryObj<SwitchStoryArgs>;

export const Playground: Story = {
	render: ({ _label, _description, _invalid, disabled, ...args }) => (
		<Field.Root disabled={disabled} invalid={_invalid}>
			<Stack
				orientation="horizontal"
				align="center"
				justify="space-between"
				gap={4}
				maxWidth="420px"
			>
				<Stack gap={1}>
					<Label variant="item">{_label}</Label>
					{_description && <Field.Description>{_description}</Field.Description>}
				</Stack>
				<Switch key={String(args.defaultChecked)} {...args} />
			</Stack>
		</Field.Root>
	),
};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md", "lg"] as const).map((size) => (
				<Specimen key={size} label={size}>
					<Switch aria-label={`${size} switch`} size={size} defaultChecked />
				</Specimen>
			))}
		</Specimens>
	),
};

const states: [string, SwitchProps][] = [
	["Off", {}],
	["On", { defaultChecked: true }],
	["Disabled", { disabled: true }],
	["Read-only", { defaultChecked: true, readOnly: true }],
	["Required", { required: true }],
];

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{states.map(([label, props]) => (
				<Specimen key={label} label={label}>
					<Switch aria-label={label} {...props} />
				</Specimen>
			))}
		</Specimens>
	),
};

export const Controlled: Story = {
	parameters: { controls: { disable: true } },
	render: function Render() {
		const [checked, setChecked] = useState(false);
		const [submitted, setSubmitted] = useState(false);
		const switchRef = useRef<HTMLElement>(null);
		return (
			<Form<{ alerts: boolean }> onFormSubmit={(values) => setSubmitted(values.alerts)}>
				<Stack gap={3} maxWidth="420px">
					<Field.Root name="alerts">
						<Stack orientation="horizontal" align="center" justify="space-between" gap={4}>
							<Stack gap={1}>
								<Label variant="item">Security alerts</Label>
								<Field.Description>
									Receive urgent notifications about your account.
								</Field.Description>
							</Stack>
							<Switch
								ref={switchRef}
								checked={checked}
								onCheckedChange={setChecked}
								value="enabled"
								required
							/>
						</Stack>
						<Field.Error />
					</Field.Root>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						<Button type="submit">Save alerts</Button>
						<Button type="button" variant="secondary" onClick={() => setChecked(false)}>
							Disable alerts
						</Button>
						<Button type="button" variant="secondary" onClick={() => switchRef.current?.focus()}>
							Focus alerts
						</Button>
					</Stack>
					<output aria-label="Alerts submitted">{String(submitted)}</output>
				</Stack>
			</Form>
		);
	},
};
