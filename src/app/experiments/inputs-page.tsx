import x from "@stylexjs/atoms";
import * as stylex from "@stylexjs/stylex";
import {
	IconCircle,
	IconEnvelope,
	IconError,
	IconGlobe,
	IconLock,
	IconPaperclip,
	IconSendTiltFill,
} from "fyicons";
import { Fragment, useState, type ReactNode } from "react";
import { CopyButton } from "@/blocks";
import {
	Button,
	Checkbox,
	Combobox,
	Field,
	Fieldset,
	type FieldSize,
	Form,
	Grid,
	Heading,
	IconButton,
	InputGroup,
	Kbd,
	KbdGroup,
	Label,
	NumberField,
	Radio,
	RadioGroup,
	Select,
	Slider,
	Stack,
	Switch,
	Text,
	Textarea,
	TextField,
} from "@/components";
import { breakpoints } from "@/styles/constants.stylex";
import { tokens } from "@/theme/tokens.stylex";
import { ItemLabel } from "../demo";
import { ExperimentPage, ExperimentSection, Titled } from "./experiments-layout";

const fieldSizes = ["sm", "md", "lg"] as const;
const fieldKindIds = ["text", "textarea", "number", "select", "combobox", "input-group"] as const;
const fieldKinds = {
	text: "Text field",
	textarea: "Textarea",
	number: "Number field",
	select: "Select",
	combobox: "Combobox",
	"input-group": "Input group",
} as const satisfies Record<(typeof fieldKindIds)[number], string>;
const fieldStates = ["default", "filled", "invalid", "read-only", "disabled"] as const;
const choiceStates = ["off", "on", "read-only", "read-only-checked", "disabled"] as const;
const valueStateIds = ["resting", "set", "disabled"] as const;
const valueStates = {
	resting: "Off / minimum",
	set: "On / value",
	disabled: "Disabled",
} as const satisfies Record<(typeof valueStateIds)[number], string>;
const frameworkItems = [
	{ label: "React", value: "react" },
	{ label: "Vue", value: "vue" },
] as const;
const regionItems = [
	{ label: "Washington, D.C., USA", value: "iad1" },
	{ label: "Frankfurt, Germany", value: "fra1" },
	{ label: "Tokyo, Japan", value: "hnd1" },
];

type FieldKind = (typeof fieldKindIds)[number];
type FieldState = (typeof fieldStates)[number];
type ChoiceState = (typeof choiceStates)[number];
type ValueState = (typeof valueStateIds)[number];

function formatLabel(value: string) {
	return value.replaceAll("-", " ").replace(/^./, (character) => character.toUpperCase());
}

/** The filled value of a field in the given state, or none for the empty default. */
function stateValue(state: FieldState, valid: string, invalid: string) {
	const value = state === "invalid" ? invalid : valid;
	return state === "default" ? undefined : value;
}

function Matrix<Row extends string, Column extends string>({
	cell,
	columns,
	columnLabel = (column) => column,
	gridStyle,
	label,
	rowNowrap,
	rows,
	rowLabel = (row) => row,
}: {
	cell: (row: Row, column: Column) => ReactNode;
	columns: readonly Column[];
	columnLabel?: (column: Column) => string;
	gridStyle: stylex.StyleXStyles;
	/** Names the scrolling region and keeps column labels on one line. */
	label?: string;
	rowNowrap?: boolean;
	rows: readonly Row[];
	rowLabel?: (row: Row) => string;
}) {
	return (
		<div
			aria-label={label}
			role={label ? "region" : undefined}
			{...stylex.props(styles.matrixOverflow)}
		>
			<div {...stylex.props(gridStyle)}>
				<span aria-hidden />
				{columns.map((column) => (
					<Text
						color="muted"
						key={column}
						size="1"
						textAlign="center"
						wrap={label ? "nowrap" : undefined}
					>
						{columnLabel(column)}
					</Text>
				))}
				{rows.map((row) => (
					<Fragment key={row}>
						<Text fontWeight="medium" size="1" wrap={rowNowrap ? "nowrap" : undefined}>
							{rowLabel(row)}
						</Text>
						{columns.map((column) => (
							<Fragment key={column}>{cell(row, column)}</Fragment>
						))}
					</Fragment>
				))}
			</div>
		</div>
	);
}

function ControlCell({ children, slider = false }: { children: ReactNode; slider?: boolean }) {
	return <div {...stylex.props(slider ? styles.sliderCell : styles.controlCell)}>{children}</div>;
}

function ChoiceControl({
	control,
	size,
	state,
}: {
	control: "Radio" | "Checkbox";
	size?: "sm" | "md";
	state: ChoiceState;
}) {
	const label = size ? `${size} ${control.toLowerCase()}` : `${control} ${formatLabel(state)}`;
	const checked = state === "on" || state === "read-only-checked";
	const readOnly = state === "read-only" || state === "read-only-checked";
	const disabled = state === "disabled";
	if (control === "Checkbox")
		return (
			<Checkbox
				defaultChecked={checked}
				disabled={size ? undefined : disabled}
				aria-label={label}
				readOnly={size ? undefined : readOnly}
				size={size}
			/>
		);
	return (
		<RadioGroup
			defaultValue={checked ? (size ?? state) : undefined}
			disabled={size ? undefined : disabled}
			aria-label={label}
			size={size}
		>
			<Radio aria-label={label} readOnly={size ? undefined : readOnly} value={size ?? state} />
		</RadioGroup>
	);
}

function ValueControl({
	control,
	state,
	label,
}: {
	control: "Switch" | "Slider";
	state: ValueState;
	label: string;
}) {
	if (control === "Switch")
		return (
			<Switch
				defaultChecked={state !== "resting"}
				disabled={state === "disabled"}
				aria-label={label}
			/>
		);
	return (
		<Slider.Root
			defaultValue={state === "resting" ? 0 : 65}
			disabled={state === "disabled"}
			size="md"
			step={5}
		>
			<Slider.Control markers={{ every: 4 }}>
				<Slider.Thumb aria-label={label} />
			</Slider.Control>
		</Slider.Root>
	);
}

function ComparisonField({
	kind,
	size,
	state,
}: {
	kind: FieldKind;
	size: FieldSize;
	state: FieldState;
}) {
	const disabled = state === "disabled";
	const invalid = state === "invalid";
	const readOnly = state === "read-only";
	const hasValue = state !== "default";
	const label = `${fieldKinds[kind]} ${formatLabel(state)}`;

	switch (kind) {
		case "text":
			return (
				<Field.Root disabled={disabled} invalid={invalid}>
					<TextField
						aria-label={label}
						defaultValue={stateValue(state, "Design system", "Design Review")}
						placeholder="Enter a value…"
						readOnly={readOnly}
						size={size}
					/>
					{invalid ? <Field.Error match>Use lowercase letters only.</Field.Error> : null}
				</Field.Root>
			);
		case "textarea":
			return (
				<Field.Root disabled={disabled} invalid={invalid}>
					<Textarea
						aria-label={label}
						defaultValue={stateValue(state, "Design system notes", "Missing project context")}
						placeholder="Enter a value…"
						readOnly={readOnly}
						rows={1}
						size={size}
					/>
					{invalid ? <Field.Error match>Add a complete sentence.</Field.Error> : null}
				</Field.Root>
			);
		case "number":
			return (
				<Field.Root disabled={disabled} invalid={invalid}>
					<NumberField.Root defaultValue={hasValue ? 8 : undefined} readOnly={readOnly} size={size}>
						<NumberField.Control aria-label={label} inputWidth="fill" />
					</NumberField.Root>
					{invalid ? (
						<Field.Error match>
							<IconError aria-hidden size="1em" />
							Enter a value below 5.
						</Field.Error>
					) : null}
				</Field.Root>
			);
		case "select":
			return (
				<Field.Root disabled={disabled} invalid={invalid} xstyle={x.width["fit-content"]}>
					<Select.Root<string>
						defaultValue={hasValue ? "react" : null}
						items={frameworkItems}
						readOnly={readOnly}
						size={size}
					>
						<Select.Trigger aria-label={label} placeholder="Choose framework" />
						<Select.Popup>
							<Select.List>
								{frameworkItems.map((item) => (
									<Select.Item key={item.value} value={item.value}>
										{item.label}
									</Select.Item>
								))}
							</Select.List>
						</Select.Popup>
					</Select.Root>
				</Field.Root>
			);
		case "combobox":
			return (
				<Field.Root disabled={disabled} invalid={invalid}>
					<Combobox.Root
						defaultValue={hasValue ? "React" : undefined}
						items={["React", "Vue"]}
						readOnly={readOnly}
						size={size}
					>
						<Combobox.InputGroup>
							<Combobox.Input aria-label={label} placeholder="Choose framework" />
						</Combobox.InputGroup>
						<Combobox.Popup>
							<Combobox.List>
								<Combobox.Item value="React">React</Combobox.Item>
								<Combobox.Item value="Vue">Vue</Combobox.Item>
							</Combobox.List>
						</Combobox.Popup>
					</Combobox.Root>
				</Field.Root>
			);
		case "input-group":
			return (
				<InputGroup.Root size={size}>
					<InputGroup.Input
						aria-invalid={invalid || undefined}
						aria-label={label}
						defaultValue={hasValue ? "Design system" : undefined}
						disabled={disabled}
						placeholder="Search projects…"
						readOnly={readOnly}
					/>
					<InputGroup.Addon position="end">
						<IconCircle size="1em" aria-hidden />
					</InputGroup.Addon>
				</InputGroup.Root>
			);
	}
}

function MeasurementGuides() {
	return (
		<div aria-hidden {...stylex.props(styles.measurementOverlay)}>
			{(["top", "baseline", "bottom"] as const).map((position) => (
				<div
					key={position}
					data-measurement-guide={position}
					{...stylex.props(styles.measurementLine, guideStyles[position])}
				/>
			))}
		</div>
	);
}

function FieldSizingMatrix() {
	return (
		<div data-field-sizing-scroll {...stylex.props(styles.horizontalOverflow)}>
			<div {...stylex.props(styles.fieldSizingCanvas)}>
				<div {...stylex.props(styles.fieldHeaderGrid)}>
					<span aria-hidden />
					{fieldKindIds.map((kind) => (
						<Text color="muted" key={kind} size="1" wrap="nowrap">
							{fieldKinds[kind]}
						</Text>
					))}
				</div>
				<Stack gap={8}>
					{fieldSizes.map((size) => (
						<div key={size} data-size-comparison={size} {...stylex.props(styles.fieldSizingRow)}>
							<Text fontWeight="medium" size="1">
								{size}
							</Text>
							<div {...stylex.props(styles.fieldControlGrid, fieldComparisonHeights[size])}>
								{fieldKindIds.map((kind) => (
									<div key={kind} {...stylex.props(styles.comparisonControl)}>
										<ComparisonField kind={kind} size={size} state="filled" />
									</div>
								))}
								<MeasurementGuides />
							</div>
						</div>
					))}
				</Stack>
			</div>
		</div>
	);
}

function CrossComponentRow() {
	return (
		<div {...stylex.props(styles.horizontalOverflow)}>
			<div {...stylex.props(styles.crossComponentHeaders)}>
				{["Input", "Input group", "Button"].map((heading) => (
					<Text key={heading} color="muted" size="1">
						{heading}
					</Text>
				))}
			</div>
			<div {...stylex.props(styles.crossComponentRow, fieldComparisonHeights.md)}>
				<div {...stylex.props(styles.comparisonControl)}>
					<TextField aria-label="Environment" defaultValue="Production" />
				</div>
				<InputGroup.Root>
					<InputGroup.Addon>
						<IconGlobe size="1em" aria-hidden />
					</InputGroup.Addon>
					<InputGroup.Input aria-label="Domain" defaultValue="acme.example.com" />
				</InputGroup.Root>
				<Button>Save changes</Button>
				<MeasurementGuides />
			</div>
		</div>
	);
}

const inputGroupSpecimens: readonly [label: string, specimen: ReactNode][] = [
	[
		"Search projects",
		<InputGroup.Root key="Search projects">
			<InputGroup.Addon>
				<IconCircle size="1em" aria-hidden />
			</InputGroup.Addon>
			<InputGroup.Input aria-label="Search projects" placeholder="Search by name…" type="search" />
			<InputGroup.Addon position="end">
				<KbdGroup>
					<Kbd size="sm">⌘</Kbd>
					<Kbd size="sm">K</Kbd>
				</KbdGroup>
			</InputGroup.Addon>
		</InputGroup.Root>,
	],
	[
		"Configure a domain",
		<InputGroup.Root key="Configure a domain">
			<InputGroup.Addon>https://</InputGroup.Addon>
			<InputGroup.Input aria-label="Project domain" defaultValue="design-system" type="url" />
			<InputGroup.Addon position="end">.example.com</InputGroup.Addon>
		</InputGroup.Root>,
	],
	[
		"Invite a teammate",
		<InputGroup.Root key="Invite a teammate">
			<InputGroup.Addon>
				<IconEnvelope size="1em" aria-hidden />
			</InputGroup.Addon>
			<InputGroup.Input aria-label="Teammate email" placeholder="name@company.com" type="email" />
			<InputGroup.Actions>
				<Button size="xs" variant="neutral">
					Invite
				</Button>
			</InputGroup.Actions>
		</InputGroup.Root>,
	],
	[
		"Copy an API token",
		<InputGroup.Root key="Copy an API token" variant="subtle">
			<InputGroup.Addon>
				<IconLock size="1em" aria-hidden />
			</InputGroup.Addon>
			<InputGroup.Input aria-label="API token" defaultValue="sk_live_••••••••42" readOnly />
			<InputGroup.Actions>
				<CopyButton
					aria-label="Copy API token"
					size="xs"
					value="sk_live_••••••••42"
					variant="ghost"
				/>
			</InputGroup.Actions>
		</InputGroup.Root>,
	],
	[
		"Set a monthly limit",
		<InputGroup.Root key="Set a monthly limit">
			<InputGroup.Addon>$</InputGroup.Addon>
			<InputGroup.Input
				aria-label="Monthly limit"
				defaultValue="250"
				inputMode="decimal"
				type="number"
			/>
			<InputGroup.Addon position="end">USD</InputGroup.Addon>
		</InputGroup.Root>,
	],
	[
		"Reply to a review",
		<InputGroup.Root key="Reply to a review" variant="elevated">
			<InputGroup.Header>Design-system review</InputGroup.Header>
			<InputGroup.Textarea aria-label="Review reply" placeholder="Write a reply…" rows={3} />
			<InputGroup.Footer>
				<InputGroup.Actions position="start">
					<IconButton
						icon={<IconPaperclip size="1em" aria-hidden />}
						label="Attach a file"
						size="sm"
						variant="ghost"
					/>
				</InputGroup.Actions>
				<InputGroup.Actions>
					<Button size="sm" startSlot={<IconSendTiltFill size="1em" aria-hidden />}>
						Send
					</Button>
				</InputGroup.Actions>
			</InputGroup.Footer>
		</InputGroup.Root>,
	],
];

type EnvironmentValues = {
	"environment-name": string;
	region: string;
	visibility: string;
	description: string;
	"automatic-rollback": boolean;
	"workspace-defaults": boolean;
};

function EnvironmentForm() {
	const [submitted, setSubmitted] = useState<EnvironmentValues | null>(null);
	return (
		<Form<EnvironmentValues> onFormSubmit={setSubmitted}>
			<Stack gap={6}>
				<Field.Root name="environment-name">
					<Grid gap={4} align="start" xstyle={styles.formFieldColumns}>
						<Stack gap={1}>
							<Label>Environment name</Label>
							<Field.Description>Used in deployment URLs and CLI commands.</Field.Description>
						</Stack>
						<Stack gap={1}>
							<TextField placeholder="Preview" required minLength={3} />
							<Field.Error match="valueMissing">Enter an environment name.</Field.Error>
							<Field.Error match="tooShort">Use at least three characters.</Field.Error>
						</Stack>
					</Grid>
				</Field.Root>
				<Field.Root name="region" xstyle={styles.formRegion}>
					<Select.Root<string> defaultValue="iad1" items={regionItems}>
						<Select.Label>Primary region</Select.Label>
						<Select.Trigger />
						<Select.Popup>
							<Select.List>
								{regionItems.map((item) => (
									<Select.Item key={item.value} value={item.value}>
										{item.label}
									</Select.Item>
								))}
							</Select.List>
						</Select.Popup>
					</Select.Root>
				</Field.Root>
				<Fieldset.Root>
					<Fieldset.Legend>Environment visibility</Fieldset.Legend>
					<Field.Root name="visibility" mt={3}>
						<RadioGroup defaultValue="preview">
							<Stack gap={3}>
								{[
									["private", "Private", "Only invited workspace members can access it."],
									["preview", "Preview", "Anyone with a signed preview link can access it."],
								].map(([value, label, description]) => (
									<Field.Item key={value}>
										<ItemLabel control={<Radio value={value} />}>{label}</ItemLabel>
										<Field.Description>{description}</Field.Description>
									</Field.Item>
								))}
							</Stack>
						</RadioGroup>
					</Field.Root>
				</Fieldset.Root>
				<Field.Root name="description">
					<Label>Description</Label>
					<Textarea
						maxRows={6}
						minRows={3}
						placeholder="Used for pull request previews and design reviews."
					/>
					<Field.Description>
						Shown to teammates when they select this environment.
					</Field.Description>
				</Field.Root>
				<Stack gap={3}>
					<Field.Root name="automatic-rollback">
						<Stack orientation="horizontal" align="center" justify="space-between" gap={4}>
							<Stack gap={1}>
								<Label>Automatic rollback</Label>
								<Field.Description>
									Keep one successful deployment ready for immediate rollback.
								</Field.Description>
							</Stack>
							<Switch defaultChecked />
						</Stack>
					</Field.Root>
					<Field.Root name="workspace-defaults">
						<ItemLabel control={<Checkbox defaultChecked />}>Apply workspace defaults</ItemLabel>
						<Field.Description>Use the workspace retention and access policies.</Field.Description>
					</Field.Root>
				</Stack>
				<Stack align="center" gap={3} justify="end" orientation="horizontal">
					<Button type="button" variant="secondary">
						Cancel
					</Button>
					<Button type="submit">Create environment</Button>
				</Stack>
				{submitted && (
					<Text
						render={<output aria-label="Submitted environment" />}
						size="1"
						xstyle={styles.formResult}
					>
						{JSON.stringify(submitted, null, 2)}
					</Text>
				)}
			</Stack>
		</Form>
	);
}

function Group({
	children,
	description,
	title,
}: {
	children: ReactNode;
	description: string;
	title: string;
}) {
	return (
		<Titled
			description={description}
			gap={5}
			heading={
				<Heading render={<h2 />} size="3">
					{title}
				</Heading>
			}
			render={<section />}
		>
			{children}
		</Titled>
	);
}

function Container({
	children,
	description,
	id,
	title,
}: {
	children: ReactNode;
	description?: string;
	id: string;
	title: string;
}) {
	return (
		<Titled
			description={description}
			gap={5}
			heading={
				<Heading render={<h3 />} size="2">
					{title}
				</Heading>
			}
			render={<section data-comparison-container={id} />}
		>
			<Stack bg="surfaceSubtle" gap={8} p={4} radius="lg">
				{children}
			</Stack>
		</Titled>
	);
}

export function InputsPage() {
	return (
		<ExperimentPage
			description="Visual parity checks for field sizing, state styling, input-group composition, and control alignment."
			title="Inputs"
		>
			<Group
				description="Compare the shared field contract across component families before composing complete forms."
				title="Fields"
			>
				<Container
					description="Compare component geometry across the shared small, medium, and large size scale."
					id="field-sizing"
					title="Sizing"
				>
					<FieldSizingMatrix />
					<Titled
						description="Compare a standalone field, composed input group, and action at medium size."
						gap={4}
						heading={
							<Heading render={<h4 />} size="1">
								Cross-component row
							</Heading>
						}
						render={<section />}
					>
						<CrossComponentRow />
					</Titled>
				</Container>
				<Container
					description="Compare medium-size states. Text field, Textarea, and Number field include error messages; Select, Combobox, and Input group demonstrate invalid styling only."
					id="field-states"
					title="States"
				>
					<Matrix
						cell={(kind, state) => (
							<div {...stylex.props(styles.stateCell)}>
								<ComparisonField kind={kind} size="md" state={state} />
							</div>
						)}
						columnLabel={formatLabel}
						columns={fieldStates}
						gridStyle={styles.fieldStateMatrix}
						label="Field state comparison"
						rowLabel={(kind) => fieldKinds[kind]}
						rowNowrap
						rows={fieldKindIds}
					/>
				</Container>
			</Group>

			<ExperimentSection
				description="Realistic compositions exercise inline addons, actions, input types, and multiline content."
				title="Input Group"
			>
				<Grid gap={6} xstyle={styles.inputGroupGrid}>
					{inputGroupSpecimens.map(([label, specimen]) => (
						<Stack key={label} gap={2}>
							<Text color="muted" size="1">
								{label}
							</Text>
							{specimen}
						</Stack>
					))}
				</Grid>
				<Titled
					gap={4}
					heading={
						<Heading render={<h3 />} size="2">
							Input padding
						</Heading>
					}
					render={<section />}
				>
					<Stack gap={2} maxWidth="36rem">
						<Text color="muted" size="1">
							Standalone input
						</Text>
						<div {...stylex.props(styles.paddingComparison)}>
							<TextField aria-label="Project slug" defaultValue="design-system" />
							<Text color="muted" size="1">
								Input group
							</Text>
							<InputGroup.Root>
								<InputGroup.Input
									aria-label="Project domain"
									defaultValue="design-system.example.com"
								/>
							</InputGroup.Root>
							{(["start", "end"] as const).map((side) => (
								<div
									key={side}
									aria-hidden
									data-padding-guide={side}
									{...stylex.props(styles.paddingGuide, paddingGuideStyles[side])}
								/>
							))}
						</div>
					</Stack>
				</Titled>
			</ExperimentSection>

			<Group
				description="Compare binary choice controls separately from compact controls that represent a changing value."
				title="Controls"
			>
				<Container id="choice-control-sizing" title="Radio and checkbox sizing">
					<Matrix
						cell={(size, control) => (
							<ControlCell>
								{size === "lg" ? (
									<Text color="muted" size="1">
										Not supported
									</Text>
								) : (
									<ChoiceControl control={control} size={size} state="on" />
								)}
							</ControlCell>
						)}
						columns={["Radio", "Checkbox"]}
						gridStyle={styles.choiceControlSizeMatrix}
						rows={fieldSizes}
					/>
				</Container>
				<Container id="choice-control-states" title="Radio and checkbox states">
					<Matrix
						cell={(control, state) => (
							<ControlCell>
								<ChoiceControl control={control} state={state} />
							</ControlCell>
						)}
						columnLabel={formatLabel}
						columns={choiceStates}
						gridStyle={styles.choiceControlStateMatrix}
						label="Radio and checkbox state comparison"
						rows={["Radio", "Checkbox"]}
					/>
				</Container>
				<Container id="value-control-sizing" title="Switch and slider sizing">
					<Matrix
						cell={(size, control) => (
							<ControlCell slider={control === "Slider"}>
								{control === "Switch" ? (
									<Switch defaultChecked aria-label={`${size} switch`} size={size} />
								) : (
									<Slider.Root defaultValue={60} disabled={false} size={size} step={5}>
										<Slider.Control markers={{ every: 4 }}>
											<Slider.Thumb aria-label={`${size} slider`} />
										</Slider.Control>
									</Slider.Root>
								)}
							</ControlCell>
						)}
						columns={["Switch", "Slider"]}
						gridStyle={styles.valueControlSizeMatrix}
						rows={fieldSizes}
					/>
				</Container>
				<Container id="value-control-states" title="Switch and slider states">
					<Matrix
						cell={(control, state) => (
							<ControlCell slider={control === "Slider"}>
								<ValueControl
									control={control}
									label={`${control} ${valueStates[state]}`}
									state={state}
								/>
							</ControlCell>
						)}
						columnLabel={(state) => valueStates[state]}
						columns={valueStateIds}
						gridStyle={styles.valueControlStateMatrix}
						label="Switch and slider state comparison"
						rows={["Switch", "Slider"]}
					/>
				</Container>
			</Group>

			<ExperimentSection
				description="The original product-shaped example remains available after the focused visual comparisons."
				title="Composed form"
			>
				<EnvironmentForm />
			</ExperimentSection>
		</ExperimentPage>
	);
}

const styles = stylex.create({
	formRegion: { width: "fit-content" },
	formResult: { overflowWrap: "anywhere", whiteSpace: "pre-wrap" },
	horizontalOverflow: { paddingBlock: tokens["--space-1"], overflowX: "auto" },
	fieldSizingCanvas: { minWidth: "82rem" },
	fieldHeaderGrid: {
		gap: tokens["--space-4"],
		display: "grid",
		gridTemplateColumns: "3rem repeat(6, minmax(11rem, 1fr))",
		marginBlockEnd: tokens["--space-3"],
	},
	fieldSizingRow: {
		gap: tokens["--space-4"],
		alignItems: "start",
		display: "grid",
		gridTemplateColumns: "3rem minmax(0, 1fr)",
	},
	fieldControlGrid: {
		gap: tokens["--space-4"],
		display: "grid",
		gridTemplateColumns: "repeat(6, minmax(11rem, 1fr))",
		position: "relative",
	},
	comparisonControl: { position: "relative", zIndex: 1, minWidth: 0 },
	crossComponentHeaders: {
		gap: tokens["--space-4"],
		display: "grid",
		gridTemplateColumns: "1fr 1fr max-content",
		marginBlockEnd: tokens["--space-2"],
		minWidth: "48rem",
	},
	crossComponentRow: {
		gap: tokens["--space-4"],
		alignItems: "start",
		display: "grid",
		gridTemplateColumns: "1fr 1fr max-content",
		position: "relative",
		minWidth: "48rem",
	},
	measurementOverlay: { inset: 0, pointerEvents: "none", position: "absolute", zIndex: 2 },
	measurementLine: {
		insetInline: 0,
		borderBlockStartColor: tokens["--fg-error"],
		borderBlockStartStyle: "solid",
		borderBlockStartWidth: "1px",
		position: "absolute",
	},
	matrixOverflow: { paddingBlockEnd: tokens["--space-2"], overflowX: "auto" },
	fieldStateMatrix: {
		gap: tokens["--space-4"],
		alignItems: "start",
		display: "grid",
		gridTemplateColumns: "max-content repeat(5, minmax(13rem, 1fr))",
		minWidth: "78rem",
	},
	stateCell: { minWidth: 0 },
	inputGroupGrid: {
		gridTemplateColumns: {
			default: "minmax(0, 1fr)",
			[breakpoints.lg]: "repeat(2, minmax(0, 1fr))",
		},
	},
	paddingComparison: {
		gap: tokens["--space-4"],
		display: "flex",
		flexDirection: "column",
		position: "relative",
	},
	paddingGuide: {
		borderInlineStartColor: tokens["--fg-error"],
		borderInlineStartStyle: "dashed",
		borderInlineStartWidth: "1px",
		pointerEvents: "none",
		position: "absolute",
		zIndex: 2,
		bottom: 0,
		top: 0,
	},
	choiceControlSizeMatrix: {
		gap: tokens["--space-5"],
		alignItems: "center",
		display: "grid",
		gridTemplateColumns: "max-content repeat(2, minmax(8rem, 1fr))",
		minWidth: "26rem",
	},
	choiceControlStateMatrix: {
		gap: tokens["--space-5"],
		alignItems: "center",
		display: "grid",
		gridTemplateColumns: "max-content repeat(5, minmax(8rem, 1fr))",
		minWidth: "42rem",
	},
	valueControlSizeMatrix: {
		gap: tokens["--space-5"],
		alignItems: "center",
		display: "grid",
		gridTemplateColumns: "max-content minmax(8rem, 0.4fr) minmax(18rem, 1fr)",
		minWidth: "34rem",
	},
	valueControlStateMatrix: {
		gap: tokens["--space-5"],
		alignItems: "center",
		display: "grid",
		gridTemplateColumns: "max-content repeat(3, minmax(14rem, 1fr))",
		minWidth: "48rem",
	},
	controlCell: {
		alignItems: "center",
		display: "flex",
		justifyContent: "center",
		minHeight: tokens["--size-control-lg"],
	},
	sliderCell: {
		alignItems: "center",
		display: "flex",
		minHeight: tokens["--size-control-lg"],
		width: "100%",
	},
	formFieldColumns: {
		gridTemplateColumns: {
			default: "minmax(0, 1fr)",
			[breakpoints.sm]: "minmax(10rem, 1fr) minmax(0, 2fr)",
		},
	},
});

const guideStyles = stylex.create({
	top: { top: 0 },
	baseline: { borderBlockStartStyle: "dashed", opacity: 0.5, top: "calc(50% + 0.34em)" },
	bottom: { bottom: 0 },
});

const paddingGuideStyles = stylex.create({
	start: { insetInlineStart: tokens["--space-2"] },
	end: { insetInlineEnd: tokens["--space-2"] },
});

const fieldComparisonHeights = stylex.create({
	sm: { height: tokens["--size-control-sm"] },
	md: { height: tokens["--size-control-md"] },
	lg: { height: tokens["--size-control-lg"] },
});
