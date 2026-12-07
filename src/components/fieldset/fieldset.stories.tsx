import type { Meta, StoryObj } from "@storybook/react-vite";
import { useId, useState, type ReactNode } from "react";
import {
	Button,
	Checkbox,
	CheckboxGroup,
	Field,
	Fieldset,
	Form,
	Label,
	Radio,
	RadioGroup,
	Stack,
	TextField,
} from "@/components";

type FieldsetStoryArgs = { disabled: boolean; _legend: string };

const meta = {
	title: "Components/Fieldset",
	component: Fieldset.Root,
	args: { disabled: false, _legend: "Contact details" },
} satisfies Meta<FieldsetStoryArgs>;

export default meta;
type Story = StoryObj<FieldsetStoryArgs>;

export const Playground: Story = {
	render: function Render({ _legend, disabled }) {
		const [submitted, setSubmitted] = useState("");
		return (
			<Form<{ firstName?: string; lastName?: string }>
				onFormSubmit={(values) => setSubmitted(JSON.stringify(values))}
			>
				<Stack gap={4} maxWidth="600px">
					<Fieldset.Root disabled={disabled}>
						<Fieldset.Legend>{_legend}</Fieldset.Legend>
						<Stack orientation="horizontal" gap={4} mt={3}>
							<Field.Root name="firstName">
								<Label>First name</Label>
								<TextField defaultValue="Alex" required />
								<Field.Error match="valueMissing">Enter your first name.</Field.Error>
							</Field.Root>
							<Field.Root name="lastName">
								<Label>Last name</Label>
								<TextField defaultValue="Morgan" required />
								<Field.Error match="valueMissing">Enter your last name.</Field.Error>
							</Field.Root>
						</Stack>
					</Fieldset.Root>
					<Button type="submit">Save contact names</Button>
					<output aria-label="Submitted contact names">{submitted}</output>
				</Stack>
			</Form>
		);
	},
};

/** Option content on the start, its control on the end. */
function Option({
	label,
	description,
	control,
}: Record<"label" | "description" | "control", ReactNode>) {
	return (
		<Field.Item>
			<Stack orientation="horizontal" align="center" justify="space-between" gap={4}>
				<Stack gap={1}>
					<Label variant="item">{label}</Label>
					<Field.Description>{description}</Field.Description>
				</Stack>
				{control}
			</Stack>
		</Field.Item>
	);
}

export const Composition: Story = {
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story:
					"Fieldset names each group. A single named Field owns its aggregate value, and Field.Item scopes each option's label and description.",
			},
		},
	},
	render: function Render() {
		const channelsLegendId = useId();
		const [submitted, setSubmitted] = useState("");
		return (
			<Form<{ channels: string[]; access: string }>
				onFormSubmit={(values) => setSubmitted(JSON.stringify(values))}
			>
				<Stack gap={6} maxWidth="520px">
					<Fieldset.Root>
						<Fieldset.Legend id={channelsLegendId}>Notification channels</Fieldset.Legend>
						<Field.Root
							name="channels"
							mt={3}
							validate={(value) =>
								Array.isArray(value) && value.length > 0
									? null
									: "Choose at least one notification channel."
							}
						>
							<Field.Description>Choose how to receive project updates.</Field.Description>
							<CheckboxGroup aria-labelledby={channelsLegendId}>
								<Stack gap={4}>
									<Option
										label="Email updates"
										description="A summary sent to your account email."
										control={<Checkbox value="email" />}
									/>
									<Option
										label="Push notifications"
										description="Timely alerts on your current device."
										control={<Checkbox value="push" />}
									/>
								</Stack>
							</CheckboxGroup>
							<Field.Error />
						</Field.Root>
					</Fieldset.Root>
					<Fieldset.Root>
						<Fieldset.Legend>Default access</Fieldset.Legend>
						<Field.Root name="access" mt={3}>
							<Field.Description>Choose one role for new project members.</Field.Description>
							<RadioGroup defaultValue="viewer">
								<Stack gap={4}>
									<Option
										label="Viewer"
										description="Read projects and follow deployments."
										control={<Radio value="viewer" />}
									/>
									<Option
										label="Editor"
										description="Create and update project content."
										control={<Radio value="editor" />}
									/>
								</Stack>
							</RadioGroup>
						</Field.Root>
					</Fieldset.Root>
					<Button type="submit">Save team preferences</Button>
					<output aria-label="Submitted team preferences">{submitted}</output>
				</Stack>
			</Form>
		);
	},
};
