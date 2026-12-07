import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconCube, IconHome, IconSettings, IconShieldLock, IconUsers } from "fyicons";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Badge } from "@/components/badge/badge";
import { Button } from "@/components/button/button";
import { Drawer } from "@/components/drawer/drawer";
import { Box, Stack } from "@/components/layout";
import { Separator } from "@/components/separator/separator";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { NavList, type NavListIndentLevel, type NavListSize } from "./nav-list";

type StoryArgs = {
	size: NavListSize;
	current: "overview" | "deployments" | "members";
	disabled: boolean;
	indentLevel: NavListIndentLevel;
	_icon: keyof typeof icons;
};

const icons = { House: <IconHome size="1em" />, Cube: <IconCube size="1em" />, None: undefined };

const meta = {
	title: "Components/Navigation/Nav list",
	args: { size: "md", current: "overview", disabled: false, indentLevel: 0, _icon: "House" },
	argTypes: {
		size: { control: "select", options: ["sm", "md"] },
		current: { control: "select", options: ["overview", "deployments", "members"] },
		indentLevel: { control: "inline-radio", options: [0, 1] },
		_icon: { control: "select", options: Object.keys(icons) },
	},
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;
const fixed = { parameters: { controls: { disable: true } } };

export const Playground: Story = {
	render: ({ size, current, disabled, indentLevel, _icon }) => (
		<Box height="28rem" width="18rem">
			<NavList.Root aria-label="Project navigation" size={size}>
				<NavList.Section label="Project">
					<NavList.Item
						label="Overview"
						href="#overview"
						icon={icons[_icon]}
						current={current === "overview" && "page"}
					/>
					<NavList.Item
						label="Deployments"
						href="#deployments"
						icon={<IconCube size="1em" />}
						indentLevel={indentLevel}
						current={current === "deployments" && "page"}
						badge={<Badge size="sm">12</Badge>}
					/>
					<NavList.Item
						label="Members"
						icon={<IconUsers size="1em" />}
						disabled={disabled}
						current={current === "members" && "page"}
					/>
				</NavList.Section>
			</NavList.Root>
		</Box>
	),
};

function DeployGroup({ defaultOpen = false }: { defaultOpen?: boolean }) {
	return (
		<NavList.CollapsibleGroup defaultOpen={defaultOpen}>
			<NavList.CollapsibleGroupTrigger label="Deploy" icon={<IconCube size="1em" />} />
			<NavList.CollapsibleGroupPanel>
				<NavList.Item label="Deployments" href="#deployments" />
				<NavList.Item label="Workers" href="#workers" />
			</NavList.CollapsibleGroupPanel>
		</NavList.CollapsibleGroup>
	);
}

function ProjectDrilldown() {
	return (
		<NavList.Drilldown defaultValue="account">
			<NavList.DrilldownPanel value="account" label="Account navigation">
				<NavList.DrilldownTrigger
					to="project"
					label="Project settings"
					icon={<IconSettings size="1em" />}
				/>
			</NavList.DrilldownPanel>
			<NavList.DrilldownPanel value="project" label="Project">
				<NavList.DrilldownBack to="account" />
				<NavList.Section label="Project" visuallyHideLabel>
					<NavList.Item label="Members" href="#members" />
					<NavList.Item label="Billing" href="#billing" />
				</NavList.Section>
			</NavList.DrilldownPanel>
		</NavList.Drilldown>
	);
}

export const Examples: Story = {
	...fixed,
	render: () => (
		<Specimens>
			<Specimen label="Rows, current location, disabled, and hidden section label">
				<Box width="18rem">
					<NavList.Root aria-label="Workspace navigation">
						<NavList.Section label="Main" description="Workspace pages" endSlot="3">
							<NavList.Item
								label="Overview"
								href="#overview"
								icon={<IconHome size="1em" />}
								current="page"
							/>
							<NavList.Item
								label="Deployments"
								href="#deployments"
								indentLevel={1}
								badge={<Badge size="sm">4</Badge>}
							/>
							<NavList.Item label="Current location" href="#location" current="location" />
							<NavList.Item label="Disabled link" href="#disabled" disabled />
						</NavList.Section>
						<Separator />
						<NavList.Section label="Hidden section label" visuallyHideLabel>
							<NavList.Item
								label="A very long navigation row label that truncates cleanly inside the available column"
								href="#long"
							/>
						</NavList.Section>
					</NavList.Root>
				</Box>
			</Specimen>
			<Specimen label="Collapsible groups">
				<Box width="18rem">
					<NavList.Root aria-label="Build navigation">
						<NavList.Section label="Build">
							<NavList.CollapsibleGroup defaultOpen>
								<NavList.CollapsibleGroupTrigger label="Build" icon={<IconSettings size="1em" />} />
								<NavList.CollapsibleGroupPanel>
									<NavList.Item label="Variables" href="#variables" current="page" />
									<DeployGroup defaultOpen />
								</NavList.CollapsibleGroupPanel>
							</NavList.CollapsibleGroup>
						</NavList.Section>
					</NavList.Root>
				</Box>
			</Specimen>
			<Specimen label="Icon presentation with child popovers">
				<Box height="12rem">
					<NavList.NavListPresentationProvider presentation="icon">
						<NavList.Root aria-label="Collapsed project navigation">
							<NavList.Section label="Project" visuallyHideLabel>
								<NavList.Item
									label="Overview"
									href="#overview"
									icon={<IconHome size="1em" />}
									current="page"
								/>
								<DeployGroup />
								<ProjectDrilldown />
							</NavList.Section>
						</NavList.Root>
					</NavList.NavListPresentationProvider>
				</Box>
			</Specimen>
		</Specimens>
	),
};

function Toggle({
	label,
	checked,
	onChange,
}: {
	label: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
}) {
	return (
		<label>
			<input
				type="checkbox"
				checked={checked}
				onChange={(event) => onChange(event.target.checked)}
			/>
			{label}
		</label>
	);
}

function Controls({ children }: { children: ReactNode }) {
	return (
		<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
			{children}
		</Stack>
	);
}

function NavigationStates() {
	const [icon, setIcon] = useState(false);
	const [cancel, setCancel] = useState(false);
	const [disabled, setDisabled] = useState(false);
	const [panel, setPanel] = useState("deployments");
	const [clicks, setClicks] = useState(0);
	const [navigations, setNavigations] = useState(0);
	const onClick = (event: MouseEvent<HTMLElement>) => {
		setClicks((count) => count + 1);
		if (cancel) event.preventDefault();
	};

	return (
		<Specimens>
			<Specimen label="Controls">
				<Controls>
					<Toggle label="Icon presentation" checked={icon} onChange={setIcon} />
					<Toggle label="Cancel activation" checked={cancel} onChange={setCancel} />
					<Toggle label="Disable triggers" checked={disabled} onChange={setDisabled} />
					<label>
						Available navigation{" "}
						<select value={panel} onChange={(event) => setPanel(event.target.value)}>
							<option value="deployments">Deployments</option>
							<option value="workers">Workers</option>
							<option value="none">None</option>
						</select>
					</label>
					<output aria-label="Click callbacks">{clicks}</output>
					<output aria-label="Navigation callbacks">{navigations}</output>
				</Controls>
			</Specimen>
			<Specimen label="Navigation">
				<Box width={icon ? "4rem" : "18rem"} height="20rem">
					<NavList.NavListPresentationProvider presentation={icon ? "icon" : "expanded"}>
						<NavList.Root
							aria-label="Configurable navigation"
							onNavigate={() => setNavigations((count) => count + 1)}
						>
							<NavList.Section label="Project" visuallyHideLabel={icon}>
								<NavList.Item label="Overview" href="#overview" current="page" onClick={onClick} />
								<NavList.Item label="Unavailable" href="#unavailable" disabled />
								<NavList.CollapsibleGroup>
									<NavList.CollapsibleGroupTrigger
										label="Deploy"
										aria-label="Open deployment navigation"
										icon={<IconCube size="1em" />}
										disabled={disabled}
										onClick={onClick}
									/>
									{panel !== "none" && (
										<NavList.CollapsibleGroupPanel key={panel}>
											<NavList.Item
												label={panel === "deployments" ? "Deployments" : "Workers"}
												href={"#" + panel}
											/>
										</NavList.CollapsibleGroupPanel>
									)}
								</NavList.CollapsibleGroup>
								<NavList.Drilldown defaultValue="account">
									<NavList.DrilldownPanel value="account" label="Account">
										<NavList.DrilldownTrigger
											to="settings"
											label="Settings"
											aria-label="Open account settings"
											icon={<IconSettings size="1em" />}
											disabled={disabled}
											onClick={onClick}
										/>
									</NavList.DrilldownPanel>
									<NavList.DrilldownPanel value="settings" label="Settings">
										<NavList.DrilldownBack to="account" />
										<NavList.Item label="Members" href="#members" />
									</NavList.DrilldownPanel>
								</NavList.Drilldown>
							</NavList.Section>
						</NavList.Root>
					</NavList.NavListPresentationProvider>
				</Box>
			</Specimen>
		</Specimens>
	);
}

export const States: Story = { ...fixed, render: () => <NavigationStates /> };

function DrilldownExample() {
	const [value, setValue] = useState("account");
	const [controlled, setControlled] = useState(true);
	const [defer, setDefer] = useState(false);
	const [icon, setIcon] = useState(false);
	const [request, setRequest] = useState({ value: "account", direction: "forward", count: 0 });
	const scrollRef = useRef<HTMLDivElement>(null);

	return (
		<Specimens>
			<Specimen label="Controls">
				<Controls>
					<Toggle label="Controlled navigation" checked={controlled} onChange={setControlled} />
					<Toggle label="Defer navigation update" checked={defer} onChange={setDefer} />
					<Toggle label="Icon presentation" checked={icon} onChange={setIcon} />
					<Button onClick={() => setValue(request.value)}>Apply requested navigation</Button>
					<output aria-label="Requested navigation">
						{request.value} {request.direction} {request.count}
					</output>
					<output aria-label="Supplied navigation">{value}</output>
				</Controls>
			</Specimen>
			<Specimen label="Externally scrolled drilldown">
				<Box
					ref={scrollRef}
					data-testid="account-scroll"
					height="18rem"
					width={icon ? "4rem" : "18rem"}
					style={{ overflowY: "auto" }}
				>
					<NavList.NavListPresentationProvider
						presentation={icon ? "icon" : "expanded"}
						scrollMode="external"
						scrollRef={scrollRef}
					>
						<NavList.Root aria-label="Account navigation">
							<NavList.Drilldown
								key={String(controlled)}
								value={controlled ? value : undefined}
								defaultValue="account"
								onValueChange={(nextValue, details) => {
									setRequest((previous) => ({
										value: nextValue,
										direction: details.direction,
										count: previous.count + 1,
									}));
									if (!defer) setValue(nextValue);
								}}
							>
								<NavList.DrilldownPanel value="account" label="Account navigation">
									<NavList.Section label="Account">
										<NavList.Item label="Overview" icon={<IconHome size="1em" />} href="#account" />
										{Array.from({ length: 10 }, (_, index) => (
											<NavList.Item
												key={index}
												label={`Account ${index + 1}`}
												href={`#account-${index + 1}`}
											/>
										))}
										<NavList.DrilldownTrigger
											to="project"
											label="Project settings"
											icon={<IconSettings size="1em" />}
										/>
										<NavList.DrilldownTrigger
											to="security"
											label="Security"
											icon={<IconShieldLock size="1em" />}
										/>
									</NavList.Section>
								</NavList.DrilldownPanel>
								<NavList.DrilldownPanel value="project" label="Project">
									<NavList.DrilldownBack to="account" />
									<NavList.Section label="Project" visuallyHideLabel>
										<NavList.Item label="Members" href="#members" />
										<NavList.Item label="Billing" href="#billing" />
										<NavList.Item label="Environments" href="#environments" />
										<NavList.DrilldownTrigger to="security" label="Security settings" />
									</NavList.Section>
								</NavList.DrilldownPanel>
								<NavList.DrilldownPanel value="security" label="Security">
									<NavList.DrilldownBack to="account" />
									<NavList.Section label="Security">
										<NavList.Item label="Single sign-on" href="#sso" />
										<NavList.Item label="Audit log" href="#audit-log" />
									</NavList.Section>
								</NavList.DrilldownPanel>
							</NavList.Drilldown>
						</NavList.Root>
					</NavList.NavListPresentationProvider>
				</Box>
			</Specimen>
		</Specimens>
	);
}

export const Drilldown: Story = { ...fixed, render: () => <DrilldownExample /> };

function DrawerExample() {
	const [open, setOpen] = useState(false);
	const [icon, setIcon] = useState(false);

	return (
		<Specimens>
			<Specimen label="Drawer closes on navigation, not on disclosure or cancelled links">
				<Controls>
					<Toggle label="Icon presentation" checked={icon} onChange={setIcon} />
					<Drawer.Root open={open} onOpenChange={setOpen}>
						<Drawer.Trigger render={<Button />}>Open navigation</Drawer.Trigger>
						<Drawer.Portal>
							<Drawer.Backdrop />
							<Drawer.Viewport>
								<Drawer.Popup>
									<Drawer.Content>
										<Drawer.Body>
											<NavList.NavListPresentationProvider
												presentation={icon ? "icon" : "expanded"}
											>
												<NavList.Root
													aria-label="Drawer navigation"
													onNavigate={() => setOpen(false)}
												>
													<NavList.Section label="Project">
														<NavList.Item
															label="Overview"
															href="#overview"
															icon={<IconHome size="1em" />}
														/>
														<NavList.Item
															label="Cancelled link"
															href="#cancelled"
															onClick={(event) => event.preventDefault()}
														/>
														<DeployGroup />
														<ProjectDrilldown />
													</NavList.Section>
												</NavList.Root>
											</NavList.NavListPresentationProvider>
										</Drawer.Body>
									</Drawer.Content>
								</Drawer.Popup>
							</Drawer.Viewport>
						</Drawer.Portal>
					</Drawer.Root>
				</Controls>
			</Specimen>
		</Specimens>
	);
}

export const InDrawer: Story = { ...fixed, name: "In drawer", render: () => <DrawerExample /> };
