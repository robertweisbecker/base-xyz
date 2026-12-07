import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState, type ReactNode } from "react";
import { Button, Field, Fieldset, Form, Stack, Text } from "@/components";
import { ChoiceLabel } from "@/components/storybook/choice-label";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Radio, RadioGroup, type RadioGroupProps, type RadioProps, type RadioSize } from "./radio";

type RadioStoryArgs = Pick<RadioProps, "aria-invalid"> & {
	_label: string;
	_description: string;
	defaultValue: string;
	disabled: boolean;
	readOnly: boolean;
	required: boolean;
	size: RadioSize;
};

const meta = {
	title: "Components/Radio",
	args: {
		_label: "Email",
		_description: "Send updates to your email address.",
		defaultValue: "email",
		disabled: false,
		readOnly: false,
		required: false,
		size: "md",
	},
	argTypes: {
		"aria-invalid": { control: "boolean" },
		defaultValue: { control: "inline-radio", options: ["email", "push", "none"] },
		size: { control: "inline-radio", options: ["sm", "md"] },
	},
} satisfies Meta<RadioStoryArgs>;

export default meta;
type Story = StoryObj<RadioStoryArgs>;

type Option = {
	value: string;
	label: ReactNode;
	description?: ReactNode;
	radio?: Omit<RadioProps, "value"> & { "data-testid"?: string };
};

/** Story fixture: a legend-named Fieldset whose Field owns one radio group. */
function Group({
	legend,
	name,
	options,
	disabled,
	...props
}: RadioGroupProps<string> & { legend: string; options: Option[] }) {
	return (
		<Fieldset.Root disabled={disabled}>
			<Fieldset.Legend>
				{legend}
				{props.required && (
					<Text render={<span />} color="error" ms={1} aria-hidden>
						*
					</Text>
				)}
			</Fieldset.Legend>
			<Field.Root name={name} mt={3}>
				<RadioGroup {...props}>
					<Stack gap={3}>
						{options.map(({ value, label, description, radio }) => (
							<Field.Item key={value} disabled={radio?.disabled}>
								<ChoiceLabel>
									<Radio value={value} {...radio} />
									{label}
								</ChoiceLabel>
								{description && <Field.Description>{description}</Field.Description>}
							</Field.Item>
						))}
					</Stack>
				</RadioGroup>
				<Field.Error />
			</Field.Root>
		</Fieldset.Root>
	);
}

export const Playground: Story = {
	render: ({ _label, _description, defaultValue, "aria-invalid": ariaInvalid, ...args }) => (
		<Group
			key={defaultValue}
			legend="Notification channel"
			name="playground-channel"
			defaultValue={defaultValue}
			{...args}
			options={[
				{
					value: "email",
					label: _label,
					description: _description,
					radio: { "aria-invalid": ariaInvalid },
				},
				{ value: "push", label: "Push", description: "Show updates on this device." },
				{ value: "none", label: "None", description: "Do not send updates." },
			]}
		/>
	),
};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md"] as const).map((size) => (
				<Specimen key={size} label={size}>
					<Group
						legend="Density"
						name={`density-${size}`}
						size={size}
						defaultValue="compact"
						options={[
							{ value: "compact", label: "Compact" },
							{ value: "comfortable", label: "Comfortable" },
						]}
					/>
				</Specimen>
			))}
		</Specimens>
	),
};

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Selected, read-only, and disabled options">
				<Group
					legend="Plan"
					name="states-plan"
					defaultValue="free"
					options={[
						{ value: "free", label: "Free" },
						{ value: "pro", label: "Pro" },
						{
							value: "pro-plus",
							label: "Pro+",
							description: "Read-only",
							radio: { readOnly: true },
						},
						{ value: "ultra", label: "Ultra", description: "Disabled", radio: { disabled: true } },
					]}
				/>
			</Specimen>
			<Specimen label="Disabled group">
				<Group
					legend="Region"
					name="states-region"
					disabled
					defaultValue="americas"
					options={[
						{ value: "americas", label: "Americas" },
						{ value: "europe", label: "Europe" },
					]}
				/>
			</Specimen>
			<Specimen label="Read-only">
				<Group
					legend="Access level"
					name="states-access"
					data-testid="readonly-radio-group"
					defaultValue="editor"
					readOnly
					options={[
						{ value: "viewer", label: "Viewer", radio: { "data-testid": "readonly-radio-viewer" } },
						{ value: "editor", label: "Editor", radio: { "data-testid": "readonly-radio-editor" } },
					]}
				/>
			</Specimen>
			<Specimen label="Required">
				<Group
					legend="Deployment region"
					name="states-required"
					required
					options={[
						{ value: "us", label: "United States" },
						{ value: "eu", label: "Europe" },
					]}
				/>
			</Specimen>
		</Specimens>
	),
};

export const Controlled: Story = {
	parameters: { controls: { disable: true } },
	render: function Render() {
		const [visibility, setVisibility] = useState("");
		const [submitted, setSubmitted] = useState("");
		const privateRef = useRef<HTMLElement>(null);
		return (
			<Form<{ visibility: string }> onFormSubmit={(values) => setSubmitted(values.visibility)}>
				<Stack gap={3}>
					<Group
						legend="Project visibility"
						name="visibility"
						value={visibility}
						onValueChange={setVisibility}
						required
						options={[
							{
								value: "private",
								label: "Private",
								description: "Only invited collaborators can access it.",
								radio: { ref: privateRef },
							},
							{
								value: "team",
								label: "Team",
								description: "Everyone in the workspace can access it.",
							},
						]}
					/>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						<Button type="submit">Save visibility</Button>
						<Button type="button" variant="secondary" onClick={() => setVisibility("private")}>
							Select private
						</Button>
						<Button type="button" variant="secondary" onClick={() => privateRef.current?.focus()}>
							Focus private
						</Button>
					</Stack>
					<output aria-label="Submitted visibility">{submitted}</output>
				</Stack>
			</Form>
		);
	},
};
