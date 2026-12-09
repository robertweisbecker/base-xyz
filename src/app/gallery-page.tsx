import x from "@stylexjs/atoms";
import * as stylex from "@stylexjs/stylex";
import { useId, useState, type ReactNode } from "react";
import {
	AgentActionApproval,
	AsyncJobProgress,
	ConfirmationDialog,
	ContextPopover,
	GoalToolbar,
	ModelSelector,
	PageHeader,
	PasswordField,
	PromptComposer,
	StreamingResponse,
} from "@/blocks";
import {
	IconArrowRight,
	IconBlueprint,
	IconBookRepository,
	IconDuplicateSticky,
	IconFileSearch,
	IconFolderOpen,
	IconInfoFill,
	IconPlus,
	IconSearch,
	IconTextBold,
	IconTextBoldInactive,
	IconThumbsDown,
	IconThumbsDownFill,
	IconThumbsUp,
	IconThumbsUpFill,
	IconTrash,
	IconX,
} from "fyicons";
import {
	AlertDialog,
	Avatar,
	Badge,
	Breadcrumbs,
	Button,
	Callout,
	Card,
	Checkbox,
	CheckboxGroup,
	Code,
	CodeBlock,
	Collapsible,
	Combobox,
	CommandPalette,
	CopyButton,
	DataTable,
	type DataTableColumnDef,
	DescriptionList,
	Dialog,
	Drawer,
	EmptyState,
	Field,
	Fieldset,
	Form,
	Heading,
	IconButton,
	InfoTip,
	InputGroup,
	Item,
	Label,
	Link,
	LinkPreview,
	Loader,
	Menu,
	Meter,
	NumberField,
	Popover,
	Progress,
	Radio,
	RadioGroup,
	ScrollArea,
	SegmentedControl,
	Select,
	Separator,
	Slider,
	Stack,
	Stepper,
	Switch,
	Table,
	Tabs,
	Text,
	Textarea,
	TextField,
	Toast,
	Toggle,
	ToggleGroup,
	Toolbar,
	Tooltip,
	VisuallyHidden,
} from "@/components";
import { breakpoints } from "@/styles/constants.stylex";
import { tokens } from "@/theme/tokens.stylex";
import {
	exampleDefaultValue,
	exampleEffortOptions,
	exampleModelGroups,
	exampleSpeedOptions,
} from "@/blocks/model-selector/model-selector.examples";
import { ItemLabel, WorkflowSteps } from "./demo";

const styles = stylex.create({
	section: { width: "100%" },
	sectionHeader: {
		gap: tokens["--space-2"],
		paddingBlock: tokens["--space-4"],
		paddingInline: tokens["--space-4"],
		alignItems: "center",
		display: "flex",
	},
	sectionTitle: {
		margin: 0,
		color: tokens["--fg"],
		fontSize: tokens["--font-size-2"],
		fontWeight: tokens["--font-weight-regular"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
	},
	componentGrid: {
		gap: "1px",
		paddingInline: 1,
		display: "grid",
		gridTemplateColumns: {
			default: "1fr",
			[breakpoints.sm]: "repeat(2, minmax(0, 1fr))",
			[breakpoints.lg]: "repeat(4, minmax(0, 1fr))",
		},
	},
	blockGrid: {
		gap: "1px",
		display: "grid",
		gridTemplateColumns: { default: "1fr", [breakpoints.lg]: "repeat(2, minmax(0, 1fr))" },
	},
	componentCell: {
		padding: tokens["--space-4"],
		borderRadius: tokens["--radius-md"],
		backgroundColor: tokens["--color-gray-s1"],
		boxSizing: "border-box",
		display: "grid",
		gridTemplateRows: "minmax(0, 1fr) auto",
		minHeight: { default: "220px", [breakpoints.sm]: "248px" },
		minWidth: 0,
	},
	blockCell: {
		padding: tokens["--space-4"],
		borderRadius: tokens["--radius-lg"],
		backgroundColor: tokens["--color-gray-s1"],
		boxSizing: "border-box",
		display: "grid",
		gridTemplateRows: "minmax(0, 1fr) auto",
		minHeight: { default: "320px", [breakpoints.sm]: "360px" },
		minWidth: 0,
	},
	componentFillerCell: {
		borderRadius: tokens["--radius-md"],
		backgroundColor: tokens["--color-gray-s1"],
		boxSizing: "border-box",
		minHeight: { default: "220px", [breakpoints.sm]: "248px" },
	},
	componentFillerOne: {
		display: { default: "none", [breakpoints.sm]: "block" },
	},
	componentFillerLarge: {
		display: { default: "none", [breakpoints.lg]: "block" },
	},
	cellTitle: {
		margin: 0,
		color: tokens["--fg-subtle"],
		fontSize: tokens["--font-size-1"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
		textAlign: "center",
	},
	cellContent: {
		paddingBlock: tokens["--space-4"],
		alignItems: "center",
		display: "flex",
		justifyContent: "center",
		minHeight: 0,
		minWidth: 0,
	},
	buttonStack: {
		gap: tokens["--space-2"],
		alignItems: "center",
		display: "flex",
		flexDirection: "column",
	},
	controlStack: {
		gap: tokens["--space-3"],
		display: "flex",
		flexDirection: "column",
		width: "min(100%, 180px)",
	},
	compactField: { width: "min(100%, 180px)" },
	compactWide: { width: "min(100%, 220px)" },
	cardSample: { width: "min(100%, 230px)" },
	badgeStack: { gap: tokens["--space-2"], alignItems: "center", display: "flex", flexWrap: "wrap" },
	codeSample: { width: "min(100%, 210px)" },
	galleryWide: { width: "min(100%, 24rem)" },
	inputGroupSample: { width: "min(100%, 240px)" },
	linkStack: {
		gap: tokens["--space-1"],
		display: "flex",
		flexDirection: "column",
		fontSize: tokens["--font-size-1"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
	},
	scrollAreaSample: {
		borderColor: tokens["--border"],
		borderRadius: tokens["--radius-md"],
		borderStyle: "solid",
		borderWidth: "1px",
		backgroundColor: tokens["--canvas"],
		height: "112px",
		width: "min(100%, 210px)",
	},
	scrollAreaContent: {
		padding: tokens["--space-2"],
		gap: tokens["--space-1"],
		display: "flex",
		flexDirection: "column",
	},
	scrollItem: {
		borderRadius: tokens["--radius-sm"],
		paddingBlock: tokens["--space-2"],
		paddingInline: tokens["--space-3"],
		backgroundColor: tokens["--surface"],
		fontSize: tokens["--font-size-1"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
	},
	separatorSample: {
		gap: tokens["--space-2"],
		alignItems: "center",
		color: tokens["--fg-muted"],
		display: "flex",
		flexDirection: "column",
		fontSize: tokens["--font-size-1"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
		width: "min(100%, 180px)",
	},
	toggleRow: {
		padding: 2,
		borderRadius: tokens["--radius-md"],
		gap: 1,
		outline: `1px solid ${tokens["--border"]}`,
		alignItems: "center",
		backgroundColor: tokens["--canvas"],
		display: "inline-flex",
	},
	blockWide: { width: "min(100%, 36rem)" },
	fullWidth: { width: "100%" },
});

const plusIcon = <IconPlus size="1em" aria-hidden />;
const frameworks = ["React", "Vue", "Svelte", "Solid"];
const streamedText =
	"The component grid now separates primitives from blocks and keeps larger compositions in a roomier layout.";

type Deployment = { status: "Ready" | "Failed"; url: string; updated: string };
const deployments: Deployment[] = [
	{ status: "Ready", url: "app.example.com", updated: "2m ago" },
	{ status: "Failed", url: "preview.example.com", updated: "18m ago" },
];
const deploymentColumns: DataTableColumnDef<Deployment>[] = [
	{ accessorKey: "url", header: "URL" },
	{ accessorKey: "status", header: "Status" },
	{ accessorKey: "updated", header: "Updated" },
];

const comboboxPopup = (
	<Combobox.Popup>
		<Combobox.Empty>No matching components.</Combobox.Empty>
		<Combobox.List>
			{(item: string) => (
				<Combobox.Item key={item} value={item}>
					{item}
				</Combobox.Item>
			)}
		</Combobox.List>
	</Combobox.Popup>
);

function RadioFieldset({
	legend,
	name,
	options,
}: {
	legend: string;
	name: string;
	options: readonly (readonly [value: string, label: string])[];
}) {
	return (
		<Fieldset.Root>
			<Fieldset.Legend>{legend}</Fieldset.Legend>
			<Field.Root name={name} mt={3}>
				<RadioGroup defaultValue={options[0]?.[0]}>
					<Stack gap={3}>
						{options.map(([value, label]) => (
							<Field.Item key={value}>
								<ItemLabel control={<Radio value={value} />}>{label}</ItemLabel>
							</Field.Item>
						))}
					</Stack>
				</RadioGroup>
			</Field.Root>
		</Fieldset.Root>
	);
}

function CheckboxGroupSpecimen() {
	const legendId = useId();
	return (
		<Fieldset.Root>
			<Fieldset.Legend id={legendId}>Files</Fieldset.Legend>
			<Field.Root name="files" mt={2}>
				<CheckboxGroup defaultValue={["readme"]} aria-labelledby={legendId}>
					<Stack gap={3}>
						{["Readme", "Changelog"].map((file) => (
							<Field.Item key={file}>
								<ItemLabel control={<Checkbox value={file.toLowerCase()} />}>{file}</ItemLabel>
							</Field.Item>
						))}
					</Stack>
				</CheckboxGroup>
			</Field.Root>
		</Fieldset.Root>
	);
}

function FormSpecimen() {
	const [submitted, setSubmitted] = useState("");
	return (
		<Form<{ project: string }> onFormSubmit={({ project }) => setSubmitted(project)}>
			<Stack gap={3}>
				<Field.Root name="project">
					<Label>Project name</Label>
					<TextField defaultValue="Design system" required />
					<Field.Error />
				</Field.Root>
				<Button type="submit" size="sm">
					Save project
				</Button>
				<Text render={<output aria-label="Submitted project" />} size="1" color="muted">
					{submitted ? `Submitted: ${submitted}` : "No project submitted."}
				</Text>
			</Stack>
		</Form>
	);
}

function ToastList() {
	return Toast.useToastManager().toasts.map((toast) => (
		<Toast.Root key={toast.id} toast={toast}>
			<Toast.Content>
				<Toast.Text>
					<Toast.Title />
					<Toast.Description />
				</Toast.Text>
				<Toast.Close
					render={
						<IconButton
							icon={<IconX size="1em" aria-hidden />}
							label="Dismiss notification"
							tooltip={false}
							variant="ghost"
						/>
					}
				/>
			</Toast.Content>
		</Toast.Root>
	));
}

function ToastSpecimen() {
	const [manager] = useState(Toast.createToastManager);
	return (
		<Toast.Provider timeout={5000} toastManager={manager}>
			<Button
				variant="secondary"
				onClick={() =>
					manager.add({
						title: "Changes saved",
						description: "Your project settings are up to date.",
					})
				}
			>
				Create toast
			</Button>
			<Toast.Portal>
				<Toast.Viewport>
					<ToastList />
				</Toast.Viewport>
			</Toast.Portal>
		</Toast.Provider>
	);
}

const componentSpecimens = {
	AlertDialog: (
		<AlertDialog.Root>
			<AlertDialog.Trigger render={<Button variant="secondary" />}>Delete item</AlertDialog.Trigger>
			<AlertDialog.Popup>
				<AlertDialog.Header>
					<AlertDialog.Title>Delete item?</AlertDialog.Title>
					<AlertDialog.Description>
						This action can be cancelled from the dialog.
					</AlertDialog.Description>
				</AlertDialog.Header>
				<AlertDialog.Footer>
					<AlertDialog.Close render={<Button variant="ghost" />}>Cancel</AlertDialog.Close>
					<AlertDialog.Close render={<Button variant="error" />}>Delete</AlertDialog.Close>
				</AlertDialog.Footer>
			</AlertDialog.Popup>
		</AlertDialog.Root>
	),
	Avatar: <Avatar image="/avatar-example.svg" name="Ada Lovelace" size={10} />,
	Badge: (
		<div {...stylex.props(styles.badgeStack)}>
			{(
				[
					["accent", "solid", "Primary"],
					["error", "solid", "Error"],
					["neutral", "subtle", "Neutral"],
					["neutral", "elevated", "Elevated"],
				] as const
			).map(([hue, variant, label]) => (
				<Badge key={label} hue={hue} variant={variant}>
					{label}
				</Badge>
			))}
		</div>
	),
	Breadcrumbs: (
		<Breadcrumbs.Root size="sm">
			<Breadcrumbs.Link href="#">Home</Breadcrumbs.Link>
			<Breadcrumbs.Separator />
			<Breadcrumbs.Link href="#">Docs</Breadcrumbs.Link>
			<Breadcrumbs.Separator />
			<Breadcrumbs.Current>Components</Breadcrumbs.Current>
		</Breadcrumbs.Root>
	),
	Button: (
		<div {...stylex.props(styles.buttonStack)}>
			{(["secondary", undefined, "ghost"] as const).map((variant) => (
				<Button key={variant ?? "primary"} size="sm" startSlot={plusIcon} variant={variant}>
					Create project
				</Button>
			))}
		</div>
	),
	Callout: (
		<Callout
			description="A new version is ready to install."
			hue="accent"
			icon={<IconInfoFill size="1em" aria-hidden />}
			title="Update available"
		/>
	),
	Card: (
		<Card.Root size="sm" xstyle={styles.cardSample}>
			<Card.Header>
				<Card.Title>Next steps</Card.Title>
				<Card.Description>Review changes</Card.Description>
			</Card.Header>
			<Card.Footer>
				<Button size="xs" variant="ghost">
					View details
				</Button>
			</Card.Footer>
		</Card.Root>
	),
	Checkbox: (
		<Field.Root>
			<ItemLabel control={<Checkbox defaultChecked />}>Max bandwidth</ItemLabel>
		</Field.Root>
	),
	CheckboxGroup: <CheckboxGroupSpecimen />,
	Code: (
		<span style={{ fontSize: "14px" }}>
			Built with <Code>StyleX</Code> & <Code>Base UI</Code>
		</span>
	),
	CodeBlock: (
		<CodeBlock xstyle={styles.codeSample}>
			{"const sum = (a, b) => {\n  return a + b;\n};"}
		</CodeBlock>
	),
	Collapsible: (
		<Collapsible.Root defaultOpen xstyle={styles.compactWide}>
			<Collapsible.Trigger>
				Details
				<Collapsible.Icon />
			</Collapsible.Trigger>
			<Collapsible.Panel>
				<Collapsible.Content>Here's some expandable content.</Collapsible.Content>
			</Collapsible.Panel>
		</Collapsible.Root>
	),
	Combobox: (
		<Field.Root>
			<Combobox.Root items={frameworks}>
				<Combobox.Label>Framework</Combobox.Label>
				<Combobox.InputGroup>
					<Combobox.Input placeholder="Select an issue..." />
				</Combobox.InputGroup>
				{comboboxPopup}
			</Combobox.Root>
		</Field.Root>
	),
	"Combobox multiple": (
		<Field.Root>
			<Combobox.Root<string, true> items={frameworks} multiple defaultValue={["React", "Solid"]}>
				<Combobox.Label>Libraries</Combobox.Label>
				<Combobox.InputGroup variant="chips">
					<Combobox.Chips>
						<Combobox.Value>
							{(value: string[]) => (
								<>
									{value.map((item) => (
										<Combobox.Chip
											key={item}
											endSlot={<Combobox.ChipRemove aria-label={`Remove ${item}`} />}
										>
											{item}
										</Combobox.Chip>
									))}
									<Combobox.Input placeholder={value.length > 0 ? "" : "Choose libraries"} />
								</>
							)}
						</Combobox.Value>
					</Combobox.Chips>
				</Combobox.InputGroup>
				{comboboxPopup}
			</Combobox.Root>
		</Field.Root>
	),
	CommandPalette: (
		<CommandPalette.Root
			inline
			items={["Create project", "Search docs", "Open settings"]}
			xstyle={styles.galleryWide}
		>
			<CommandPalette.Input placeholder="Search commands..." />
			<CommandPalette.List>
				{(item: string) => (
					<CommandPalette.Item key={item} value={item}>
						{item}
					</CommandPalette.Item>
				)}
			</CommandPalette.List>
			<CommandPalette.Empty />
		</CommandPalette.Root>
	),
	CopyButton: (
		<CopyButton value="yo@bob.fyi" variant="ghost">
			yo@bob.fyi
		</CopyButton>
	),
	DataTable: (
		<DataTable
			columns={deploymentColumns}
			data={deployments}
			filterColumnId="url"
			filterPlaceholder="Filter"
			rowSelection={false}
			xstyle={styles.galleryWide}
		/>
	),
	DescriptionList: (
		<DescriptionList.Root>
			<DescriptionList.Item>
				<DescriptionList.Label>Workspace</DescriptionList.Label>
				<DescriptionList.Value>StyleX Lab</DescriptionList.Value>
			</DescriptionList.Item>
		</DescriptionList.Root>
	),
	Dialog: (
		<Dialog.Root>
			<Dialog.Trigger render={<Button variant="secondary" />}>Open dialog</Dialog.Trigger>
			<Dialog.Popup>
				<Dialog.Header>
					<Dialog.Title>Workspace settings</Dialog.Title>
					<Dialog.Description>Adjust shared project settings.</Dialog.Description>
				</Dialog.Header>
				<Dialog.Body>
					<Field.Root>
						<Label>Name</Label>
						<TextField defaultValue="StyleX Lab" />
					</Field.Root>
				</Dialog.Body>
				<Dialog.Footer>
					<Dialog.Close render={<Button variant="ghost" />}>Cancel</Dialog.Close>
					<Dialog.Close render={<Button />}>Save</Dialog.Close>
				</Dialog.Footer>
			</Dialog.Popup>
		</Dialog.Root>
	),
	Drawer: (
		<Drawer.Root>
			<Drawer.Trigger render={<Button variant="secondary" />}>Open drawer</Drawer.Trigger>
			<Drawer.Portal>
				<Drawer.Backdrop />
				<Drawer.Viewport>
					<Drawer.Popup>
						<Drawer.Handle />
						<Drawer.Header>
							<Drawer.Title>Deployment</Drawer.Title>
							<Drawer.Description>Review the pending release.</Drawer.Description>
						</Drawer.Header>
						<Drawer.Body>All checks passed.</Drawer.Body>
						<Drawer.Footer>
							<Drawer.Close render={<Button xstyle={styles.fullWidth} shape="pill" size="lg" />}>
								Done
							</Drawer.Close>
						</Drawer.Footer>
					</Drawer.Popup>
				</Drawer.Viewport>
			</Drawer.Portal>
		</Drawer.Root>
	),
	EmptyState: (
		<EmptyState
			description="Create a project to get started."
			icon={<IconFolderOpen aria-hidden size="1em" />}
			size="sm"
			title="No projects yet"
		>
			<Button size="sm">Create project</Button>
		</EmptyState>
	),
	Field: (
		<Field.Root name="project-slug">
			<Label>Project slug</Label>
			<TextField defaultValue="design-system" />
			<Field.Description>Used in your project URL.</Field.Description>
		</Field.Root>
	),
	Fieldset: (
		<Fieldset.Root>
			<Fieldset.Legend>Contact details</Fieldset.Legend>
			<Stack gap={3} mt={2}>
				{[
					["given-name", "Given name", "Ada"],
					["family-name", "Family name", "Lovelace"],
				].map(([name, label, value]) => (
					<Field.Root key={name} name={name}>
						<Label>{label}</Label>
						<TextField defaultValue={value} />
					</Field.Root>
				))}
			</Stack>
		</Fieldset.Root>
	),
	Form: <FormSpecimen />,
	Heading: (
		<Heading textAlign="center" size="6">
			The quick brown fox
		</Heading>
	),
	IconButton: <IconButton icon={plusIcon} label="Add item" variant="secondary" />,
	InfoTip: <InfoTip content="This setting applies to everyone in the workspace." />,
	InputGroup: (
		<InputGroup.Root xstyle={styles.inputGroupSample}>
			<InputGroup.Addon>
				<IconFileSearch aria-hidden size={13} />
			</InputGroup.Addon>
			<InputGroup.Input aria-label="Worker URL" defaultValue="stylex-lab" />
			<InputGroup.Addon position="end">
				<IconButton
					icon={<IconArrowRight size="1em" aria-hidden />}
					label="Copy URL"
					size="xs"
					tooltip={false}
					variant="ghost"
				/>
			</InputGroup.Addon>
		</InputGroup.Root>
	),
	Item: (
		<Item
			description="Organize files and collaborators."
			endSlot={
				<Badge hue="accent" size="sm" variant="subtle">
					Beta
				</Badge>
			}
			label="Projects"
			startSlot={<IconFolderOpen aria-hidden size="1.25em" />}
		/>
	),
	Label: (
		<Field.Root>
			<Stack render={<Label variant="item" />} orientation="horizontal" align="center" gap={2}>
				<Checkbox defaultChecked />
				Send me a copy
			</Stack>
		</Field.Root>
	),
	Link: (
		<div {...stylex.props(styles.linkStack)}>
			<Link href="#top" color="accent">
				Default (accent) link
			</Link>
			<Link href="#top" color="neutral">
				Neutral link
			</Link>
			<Link aria-current="page" href="#top" color="inherit">
				Inherited color link
			</Link>
			<Link href="https://base-ui.com/" external>
				External link
			</Link>
		</div>
	),
	LinkPreview: (
		<LinkPreview.Root>
			<LinkPreview.Trigger href="#top" render={<Link color="accent" />}>
				Hover preview
			</LinkPreview.Trigger>
			<LinkPreview.Popup>
				<LinkPreview.Content>
					<Stack orientation="horizontal" gap={2}>
						<Avatar image="/avatar-example.svg" name="Ada Lovelace" size={10} />
						<Stack>
							<LinkPreview.Title>Base + StyleX Lab</LinkPreview.Title>
							<LinkPreview.Description>Reusable primitives and blocks.</LinkPreview.Description>
						</Stack>
					</Stack>
				</LinkPreview.Content>
			</LinkPreview.Popup>
		</LinkPreview.Root>
	),
	Loader: <Loader aria-label="Loading" />,
	Menu: (
		<Menu.Root>
			<Menu.Trigger render={<Button variant="secondary" />}>Open menu</Menu.Trigger>
			<Menu.Popup positionerProps={{ align: "start" }}>
				<Menu.Item>
					{plusIcon}
					<Menu.ItemLabel>New file</Menu.ItemLabel>
				</Menu.Item>
				<Menu.Item>
					<IconDuplicateSticky size="1em" aria-hidden />
					<Menu.ItemLabel>Duplicate</Menu.ItemLabel>
				</Menu.Item>
				<Menu.Separator />
				<Menu.Item variant="error">
					<IconTrash size="1em" aria-hidden />
					<Menu.ItemLabel>Delete</Menu.ItemLabel>
				</Menu.Item>
			</Menu.Popup>
		</Menu.Root>
	),
	Meter: (
		<Meter.Root value={100} max={500} color={tokens["--bg-warning-primary"]}>
			<Meter.Label>My meter</Meter.Label>
			<Meter.Value />
			<Meter.Track>
				<Meter.Indicator />
			</Meter.Track>
		</Meter.Root>
	),
	NumberField: (
		<Field.Root>
			<NumberField.Root defaultValue={12}>
				<NumberField.ScrubArea>
					<Label xstyle={x.cursor.inherit}>Seats</Label>
				</NumberField.ScrubArea>
				<NumberField.Control inputWidth="7ch" />
			</NumberField.Root>
		</Field.Root>
	),
	Popover: (
		<Popover.Root>
			<Popover.Trigger render={<Button variant="secondary" />}>Open popover</Popover.Trigger>
			<Popover.Popup positionerProps={{ side: "top" }}>
				<Popover.Title>Notifications</Popover.Title>
				<Popover.Description>You are all caught up.</Popover.Description>
			</Popover.Popup>
		</Popover.Root>
	),
	Progress: (
		<Progress.Root value={null} aria-label="Build progress">
			<Progress.Label>Build</Progress.Label>
			<Progress.Value />
			<Progress.Track>
				<Progress.Indicator />
			</Progress.Track>
		</Progress.Root>
	),
	Radio: (
		<RadioFieldset
			legend="Selection"
			name="selection"
			options={[["selected", "Selected option"]]}
		/>
	),
	RadioGroup: (
		<RadioFieldset
			legend="Fave ape"
			name="ape"
			options={[
				["one", "Caesar"],
				["two", "Koba"],
			]}
		/>
	),
	ScrollArea: (
		<ScrollArea label="Recent component updates" xstyle={styles.scrollAreaSample}>
			<div {...stylex.props(styles.scrollAreaContent)}>
				{["Button refined", "Menu grouped", "Toast anchored", "Dialog opened", "Tooltip tuned"].map(
					(item) => (
						<div key={item} {...stylex.props(styles.scrollItem)}>
							{item}
						</div>
					),
				)}
			</div>
		</ScrollArea>
	),
	SegmentedControl: (
		<SegmentedControl.Root aria-label="View range" defaultValue="week" size="sm">
			{["Day", "Week", "Month"].map((range) => (
				<SegmentedControl.Item key={range} value={range.toLowerCase()}>
					{range}
				</SegmentedControl.Item>
			))}
		</SegmentedControl.Root>
	),
	Select: (
		<Select.Root defaultValue="v1">
			<Select.Trigger aria-label="Version" placeholder="Select version" />
			<Select.Popup>
				<Select.List>
					<Select.Item value="v1">Version 1</Select.Item>
					<Select.Item value="v2">Version 2</Select.Item>
				</Select.List>
			</Select.Popup>
		</Select.Root>
	),
	Separator: (
		<div {...stylex.props(styles.separatorSample)}>
			<span>Before</span>
			<Separator />
			<span>After</span>
		</div>
	),
	Slider: (
		<Slider.Root defaultValue={60} step={10}>
			<Slider.Header>
				<Slider.Label>Volume</Slider.Label>
				<Slider.Value />
			</Slider.Header>
			<Slider.Row>
				<Slider.Control markers={{ every: 2 }}>
					<Slider.Thumb />
				</Slider.Control>
			</Slider.Row>
		</Slider.Root>
	),
	Stepper: (
		<Stepper.Root defaultValue="profile">
			<Stepper.List aria-label="Account setup">
				{["Profile", "Security", "Review"].map((title, index) => (
					<Stepper.Step key={title} value={title.toLowerCase()}>
						<Stepper.Marker>{index + 1}</Stepper.Marker>
						<Stepper.Heading>
							<Stepper.Title>{title}</Stepper.Title>
						</Stepper.Heading>
					</Stepper.Step>
				))}
			</Stepper.List>
			<Stepper.Content>
				<Stepper.Panel value="profile">Add your personal details.</Stepper.Panel>
				<Stepper.Panel value="security">Choose authentication options.</Stepper.Panel>
				<Stepper.Panel value="review">Confirm the account setup.</Stepper.Panel>
			</Stepper.Content>
		</Stepper.Root>
	),
	Switch: (
		<Field.Root>
			<Stack orientation="horizontal" align="center" justify="space-between" gap={2}>
				<Label variant="item">Realtime sync</Label>
				<Switch defaultChecked size="sm" />
			</Stack>
		</Field.Root>
	),
	Table: (
		<Table.Root>
			<Table.Container>
				<Table.Content caption={<VisuallyHidden>Recent deployments</VisuallyHidden>}>
					<Table.Header>
						<Table.Row>
							<Table.HeaderCell>URL</Table.HeaderCell>
							<Table.HeaderCell>Status</Table.HeaderCell>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{[
							["app.example.com", "Ready"],
							["preview.example.com", "Building"],
						].map(([url, status]) => (
							<Table.Row key={url}>
								<Table.Cell>{url}</Table.Cell>
								<Table.Cell>{status}</Table.Cell>
							</Table.Row>
						))}
					</Table.Body>
				</Table.Content>
			</Table.Container>
		</Table.Root>
	),
	Tabs: (
		<Tabs.Root defaultValue="overview" size="sm">
			<Tabs.List>
				<Tabs.Tab value="overview">Overview</Tabs.Tab>
				<Tabs.Tab value="activity">Activity</Tabs.Tab>
			</Tabs.List>
			<Tabs.Content>
				<Tabs.Panel value="overview">
					<Text size="1">Workspace summary</Text>
				</Tabs.Panel>
				<Tabs.Panel value="activity">
					<Text size="1">Recent activity</Text>
				</Tabs.Panel>
			</Tabs.Content>
		</Tabs.Root>
	),
	Text: (
		<Text textAlign="center" color="muted" size="3" wrap="balance">
			Reusable typography for interface copy.
		</Text>
	),
	Textarea: (
		<Field.Root xstyle={styles.compactField}>
			<Label>Message</Label>
			<Textarea placeholder="Enter your name" rows={2} />
		</Field.Root>
	),
	TextField: (
		<div {...stylex.props(styles.controlStack)}>
			<Field.Root xstyle={styles.compactField}>
				<Label>Name</Label>
				<TextField placeholder="Type something..." />
			</Field.Root>
			<Field.Root invalid xstyle={styles.compactField}>
				<Label>Project</Label>
				<TextField defaultValue="Invalid" />
				<Field.Error match>Use at least 8 characters.</Field.Error>
			</Field.Root>
		</div>
	),
	Toast: <ToastSpecimen />,
	Toggle: (
		<div>
			<Toggle
				startSlot={<IconTextBoldInactive size="1em" aria-hidden />}
				pressedIcon={<IconTextBold size="1em" aria-hidden />}
			>
				Bold
			</Toggle>
		</div>
	),
	ToggleGroup: (
		<div {...stylex.props(styles.toggleRow)}>
			<ToggleGroup defaultValue={["bold"]}>
				<Toggle
					icon={<IconThumbsDown size="1em" aria-hidden />}
					pressedIcon={<IconThumbsDownFill size="1em" aria-hidden color={tokens["--fg-error"]} />}
					label="Bad response"
					value="thumbs-down"
				/>
				<Toggle
					icon={<IconThumbsUp size="1em" aria-hidden />}
					pressedIcon={<IconThumbsUpFill size="1em" aria-hidden color={tokens["--fg-success"]} />}
					label="Good response"
					value="thumbs-up"
				/>
			</ToggleGroup>
		</div>
	),
	Toolbar: (
		<Toolbar.Root aria-label="Search toolbar">
			<Toolbar.Input aria-label="Search" placeholder="Search..." />
			<Toolbar.Button aria-label="Search">
				<IconSearch aria-hidden size={15} />
			</Toolbar.Button>
			<Toolbar.Button aria-label="Add">
				<IconPlus aria-hidden size={15} />
			</Toolbar.Button>
		</Toolbar.Root>
	),
	Tooltip: (
		<Tooltip.Provider>
			<Tooltip.Root open>
				<Tooltip.Trigger
					render={
						<IconButton icon={plusIcon} label="Add item" tooltip={false} variant="secondary" />
					}
				/>
				<Tooltip.Popup>Add</Tooltip.Popup>
			</Tooltip.Root>
		</Tooltip.Provider>
	),
} satisfies Record<string, ReactNode>;

const blockSpecimens = {
	AgentActionApproval: (
		<AgentActionApproval.Root>
			<AgentActionApproval.Header>
				<AgentActionApproval.Title>Approve command</AgentActionApproval.Title>
				<Badge hue="accent" size="sm">
					Review
				</Badge>
			</AgentActionApproval.Header>
			<AgentActionApproval.Content>
				<AgentActionApproval.Summary>
					<AgentActionApproval.Icon>
						<IconBlueprint aria-hidden size={14} />
					</AgentActionApproval.Icon>
					<AgentActionApproval.SummaryContent>
						<AgentActionApproval.Action>Run npm test</AgentActionApproval.Action>
						<AgentActionApproval.ActionDescription>
							Executes the repository test suite.
						</AgentActionApproval.ActionDescription>
					</AgentActionApproval.SummaryContent>
				</AgentActionApproval.Summary>
				<AgentActionApproval.Details>
					<AgentActionApproval.Detail>
						<AgentActionApproval.DetailLabel>cwd</AgentActionApproval.DetailLabel>
						<AgentActionApproval.DetailValue>/Sites/stylex</AgentActionApproval.DetailValue>
					</AgentActionApproval.Detail>
				</AgentActionApproval.Details>
			</AgentActionApproval.Content>
			<AgentActionApproval.Footer>
				<AgentActionApproval.Actions>
					<Button size="sm" variant="ghost">
						Deny
					</Button>
					<Button size="sm">Allow</Button>
				</AgentActionApproval.Actions>
			</AgentActionApproval.Footer>
		</AgentActionApproval.Root>
	),
	AsyncJobProgress: (
		<AsyncJobProgress.Root status="running" value={68}>
			<AsyncJobProgress.Header>
				<AsyncJobProgress.Heading>
					<AsyncJobProgress.Title>Publishing package</AsyncJobProgress.Title>
					<AsyncJobProgress.Description>Bundling component artifacts.</AsyncJobProgress.Description>
				</AsyncJobProgress.Heading>
				<AsyncJobProgress.Status />
			</AsyncJobProgress.Header>
			<AsyncJobProgress.Progress />
			<AsyncJobProgress.Actions>
				<Button size="sm" variant="ghost">
					Cancel
				</Button>
			</AsyncJobProgress.Actions>
		</AsyncJobProgress.Root>
	),
	ConfirmationDialog: (
		<ConfirmationDialog.Root
			trigger={
				<Button size="sm" variant="secondary">
					Open confirmation
				</Button>
			}
			successToast={false}
		>
			<ConfirmationDialog.Header>
				<ConfirmationDialog.Visual>
					<IconBlueprint aria-hidden size={20} />
				</ConfirmationDialog.Visual>
				<ConfirmationDialog.Title>Confirm release</ConfirmationDialog.Title>
				<ConfirmationDialog.Description>
					This will publish the current component build.
				</ConfirmationDialog.Description>
			</ConfirmationDialog.Header>
			<ConfirmationDialog.Body>Version 0.0.0 is ready for review.</ConfirmationDialog.Body>
			<ConfirmationDialog.Footer>
				<ConfirmationDialog.Actions>
					<ConfirmationDialog.Cancel size="sm">Cancel</ConfirmationDialog.Cancel>
					<ConfirmationDialog.Confirm size="sm">Confirm</ConfirmationDialog.Confirm>
				</ConfirmationDialog.Actions>
			</ConfirmationDialog.Footer>
		</ConfirmationDialog.Root>
	),
	ContextPopover: <ContextPopover total={258_000} usage={207_000} />,
	GoalToolbar: (
		<div {...stylex.props(styles.blockWide)}>
			<GoalToolbar defaultActive defaultDescription="Redesign the demo gallery" />
		</div>
	),
	ModelSelector: (
		<ModelSelector.Root
			groups={exampleModelGroups}
			effortOptions={exampleEffortOptions}
			speedOptions={exampleSpeedOptions}
			defaultValue={exampleDefaultValue}
		>
			<ModelSelector.Trigger size="sm" variant="secondary" />
			<ModelSelector.Popup />
		</ModelSelector.Root>
	),
	PageHeader: (
		<PageHeader
			title="Component library"
			description="Primitives, blocks, and verification stories."
			headingLevel={2}
			startSlot={
				<Avatar icon={<IconBookRepository aria-hidden size="1em" />} name="Repository" size={8} />
			}
			breadcrumbs={
				<Breadcrumbs.Root size="sm">
					<Breadcrumbs.Link href="#">Docs</Breadcrumbs.Link>
					<Breadcrumbs.Separator />
					<Breadcrumbs.Current>Components</Breadcrumbs.Current>
				</Breadcrumbs.Root>
			}
			xstyle={styles.blockWide}
			actions={
				<Button size="sm" variant="neutral">
					New
				</Button>
			}
		/>
	),
	PasswordField: (
		<PasswordField.Root defaultValue="correct-horse-2" xstyle={styles.galleryWide}>
			<PasswordField.Label>Password</PasswordField.Label>
			<PasswordField.Control>
				<PasswordField.Input />
				<PasswordField.Actions>
					<PasswordField.VisibilityToggle />
				</PasswordField.Actions>
			</PasswordField.Control>
			<PasswordField.Meter requirements={[/[a-z]/, /[A-Z]/, /\d/, /.{12,}/]} />
		</PasswordField.Root>
	),
	PromptComposer: (
		<PromptComposer.Root
			defaultValue="Summarize the component API changes"
			onSubmit={() => {}}
			clearOnSubmit={false}
			xstyle={styles.blockWide}
		>
			<PromptComposer.Surface>
				<PromptComposer.Input />
				<PromptComposer.Footer>
					<PromptComposer.Options>
						<Menu.Root>
							<PromptComposer.AddTrigger />
						</Menu.Root>
						<ContextPopover total={128_000} usage={40_000} />
					</PromptComposer.Options>
					<PromptComposer.Actions>
						<PromptComposer.Submit />
					</PromptComposer.Actions>
				</PromptComposer.Footer>
			</PromptComposer.Surface>
		</PromptComposer.Root>
	),
	StreamingResponse: (
		<StreamingResponse.Root status="streaming">
			<StreamingResponse.Status />
			<StreamingResponse.Content>{streamedText}</StreamingResponse.Content>
			<StreamingResponse.Actions>
				<Toolbar.Button
					aria-label="Copy response"
					render={<CopyButton variant="ghost" value={streamedText} />}
				/>
			</StreamingResponse.Actions>
		</StreamingResponse.Root>
	),
	WorkflowProgress: (
		<WorkflowSteps
			steps={[
				{
					status: "complete",
					title: "Read exports",
					description: "Mapped components and blocks.",
				},
				{
					status: "running",
					title: "Verify layout",
					description: "Check desktop and mobile grids.",
				},
			]}
		/>
	),
} satisfies Record<string, ReactNode>;

const sections = [
	["components", "Components", componentSpecimens, styles.componentGrid, styles.componentCell],
	["blocks", "Blocks", blockSpecimens, styles.blockGrid, styles.blockCell],
] as const;

/** Specimen grids used by the demo app and the Storybook Gallery story. */
export function GalleryGrid() {
	return (
		<main>
			{sections.map(([id, title, specimens, gridStyle, cellStyle]) => {
				const cells = Object.entries(specimens);
				return (
					<section key={id} aria-labelledby={id} {...stylex.props(styles.section)}>
						<div {...stylex.props(styles.sectionHeader)}>
							<h2 id={id} {...stylex.props(styles.sectionTitle)}>
								{title}
							</h2>
							<Badge size="sm" variant="subtle" hue="neutral">
								{cells.length}
							</Badge>
						</div>
						<div {...stylex.props(gridStyle)}>
							{cells.map(([cellTitle, content]) => (
								<section key={cellTitle} {...stylex.props(cellStyle)} aria-label={cellTitle}>
									<div {...stylex.props(styles.cellContent)}>{content}</div>
									<h3 {...stylex.props(styles.cellTitle)}>{cellTitle}</h3>
								</section>
							))}
							{id === "components" &&
								[
									styles.componentFillerOne,
									styles.componentFillerLarge,
									styles.componentFillerLarge,
								].map((filler, index) => (
									<div
										key={index}
										aria-hidden
										{...stylex.props(styles.componentFillerCell, filler)}
									/>
								))}
						</div>
					</section>
				);
			})}
		</main>
	);
}
