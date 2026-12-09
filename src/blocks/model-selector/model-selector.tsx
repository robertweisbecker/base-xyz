import { IconArrowCounterClockwise, IconBoltFill } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import {
	createContext,
	Fragment,
	type ComponentProps,
	type ReactNode,
	useContext,
	useRef,
	useState,
} from "react";
import { Button, Menu } from "@/components";
import type { ButtonProps } from "@/components";
import { menuItemVars } from "@/components/menu/menu-item-vars.stylex";
import { tokens } from "@/theme/tokens.stylex";
import { breakpoints } from "@/styles/constants.stylex";

export type ModelSelectorOption = {
	value: string;
	label: ReactNode;
	description?: ReactNode;
	icon?: ReactNode;
	disabled?: boolean;
};

export type ModelSelectorGroup = {
	id: string;
	label: ReactNode;
	options: readonly ModelSelectorOption[];
};

export type ModelSelectorValue = {
	model: string;
	effort: string;
	speed: string;
};

export type ModelSelectorChangeReason = "model" | "effort" | "speed" | "reset";

export type ModelSelectorChangeDetails = {
	reason: ModelSelectorChangeReason;
};

const ModelSelectorContext = createContext<{
	defaultValue: ModelSelectorValue;
	effortOptions: readonly string[];
	groups: readonly ModelSelectorGroup[];
	latchSubmenu: () => void;
	selectedModel: ModelSelectorOption;
	speedOptions: readonly string[];
	updateValue: (value: ModelSelectorValue, reason: ModelSelectorChangeReason) => void;
	value: ModelSelectorValue;
} | null>(null);

function useModelSelector(part: string) {
	const context = useContext(ModelSelectorContext);
	if (!context) throw new Error(`ModelSelector.${part} must be used inside ModelSelector.Root.`);
	return context;
}

/** Resolves an unknown model to the first available option, keeping effort and speed. */
function normalize(groups: readonly ModelSelectorGroup[], value: ModelSelectorValue) {
	const options = groups.flatMap((group) => group.options);
	const model = options.find((option) => option.value === value.model) ?? options[0];
	if (!model) throw new Error("ModelSelector.Root requires at least one model option.");
	return { model, value: model.value === value.model ? value : { ...value, model: model.value } };
}

export function Root({
	children,
	groups,
	effortOptions,
	speedOptions,
	defaultValue,
	value,
	onValueChange,
	onOpenChange,
	...props
}: Omit<ComponentProps<typeof Menu.Root>, "children"> & {
	children: ReactNode;
	groups: readonly ModelSelectorGroup[];
	effortOptions: readonly string[];
	speedOptions: readonly string[];
	defaultValue: ModelSelectorValue;
	value?: ModelSelectorValue;
	onValueChange?: (value: ModelSelectorValue, details: ModelSelectorChangeDetails) => void;
}) {
	const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
	// A submenu that opened keeps the menu open through the implicit dismiss its pointer causes.
	const submenuOpen = useRef(false);
	const clearSubmenuLatch = useRef(0);
	const current = normalize(groups, value ?? uncontrolledValue);

	const context = {
		defaultValue: normalize(groups, defaultValue).value,
		effortOptions,
		groups,
		latchSubmenu: () => {
			submenuOpen.current = true;
		},
		selectedModel: current.model,
		speedOptions,
		updateValue: (next: ModelSelectorValue, reason: ModelSelectorChangeReason) => {
			const normalized = normalize(groups, next).value;
			if (value === undefined) setUncontrolledValue(normalized);
			onValueChange?.(normalized, { reason });
		},
		value: current.value,
	};

	return (
		<ModelSelectorContext.Provider value={context}>
			<Menu.Root
				{...props}
				onOpenChange={(open, details) => {
					const implicit = ["outside-press", "focus-out", "none"].includes(details.reason);
					if (!open && submenuOpen.current && implicit) {
						details.cancel();
						cancelAnimationFrame(clearSubmenuLatch.current);
						clearSubmenuLatch.current = requestAnimationFrame(() => {
							submenuOpen.current = false;
						});
						return;
					}
					if (!open) submenuOpen.current = false;
					onOpenChange?.(open, details);
				}}
			>
				{children}
			</Menu.Root>
		</ModelSelectorContext.Provider>
	);
}

export function Trigger({
	children,
	className,
	"aria-label": ariaLabel,
	render,
	shape,
	showEffort = true,
	size,
	style,
	xstyle,
	variant,
	...props
}: Omit<ComponentProps<typeof Menu.Trigger>, "style" | "xstyle"> &
	Pick<ButtonProps, "className" | "shape" | "size" | "style" | "xstyle" | "variant"> & {
		showEffort?: boolean;
	}) {
	const { selectedModel, value } = useModelSelector("Trigger");
	const icon = value.speed === "Fast" ? <IconBoltFill size="1em" /> : selectedModel.icon;
	const modelLabel =
		typeof selectedModel.label === "string" || typeof selectedModel.label === "number"
			? String(selectedModel.label)
			: "selected model";

	return (
		<Menu.Trigger
			aria-label={
				ariaLabel ??
				`Choose model, current ${modelLabel}${showEffort ? `, ${value.effort} effort` : ""}`
			}
			className={render ? className : undefined}
			render={
				render ?? (
					<Button
						className={className}
						shape={shape}
						size={size}
						startSlot={icon}
						style={style}
						xstyle={xstyle}
						variant={variant}
					/>
				)
			}
			{...props}
		>
			{children ?? (
				<>
					{render && icon ? (
						<span aria-hidden {...stylex.props(parts.icon)}>
							{icon}
						</span>
					) : null}
					<span {...stylex.props(parts.triggerModel)}>{selectedModel.label}</span>
					{showEffort ? <span {...stylex.props(parts.triggerSetting)}>{value.effort}</span> : null}
				</>
			)}
		</Menu.Trigger>
	);
}

export function Popup({
	positionerProps,
	xstyle,
	...props
}: Omit<ComponentProps<typeof Menu.Popup>, "children">) {
	const { value, selectedModel, groups, effortOptions, speedOptions, updateValue, defaultValue } =
		useModelSelector("Popup");

	return (
		<Menu.Popup
			positionerProps={{ align: "start", side: "top", ...positionerProps }}
			xstyle={[parts.popup, xstyle]}
			{...props}
		>
			<Setting
				label="Model"
				value={selectedModel.label}
				sideOffset={4}
				alignOffset={-24}
				popupStyle
			>
				<List
					groups={groups}
					value={value.model}
					onValueChange={(model) => updateValue({ ...value, model }, "model")}
				/>
			</Setting>
			{(
				[
					["Effort", "effort", effortOptions],
					["Speed", "speed", speedOptions],
				] as const
			).map(([label, key, options]) => (
				<Setting
					key={key}
					label={label}
					value={value[key]}
					valueIcon={value[key] === "Fast" ? <IconBoltFill size="1em" /> : undefined}
					sideOffset={0}
					alignOffset={-28}
				>
					<Menu.RadioGroup
						value={value[key]}
						onValueChange={(next: string) => updateValue({ ...value, [key]: next }, key)}
					>
						<Menu.GroupLabel>{label}</Menu.GroupLabel>
						{options.map((option) => (
							<Menu.RadioItem key={option} value={option}>
								<Menu.ItemLabel>{option}</Menu.ItemLabel>
							</Menu.RadioItem>
						))}
					</Menu.RadioGroup>
				</Setting>
			))}
			<Menu.Separator />
			<Menu.Item
				{...stylex.props(parts.resetItem)}
				onClick={() => updateValue(defaultValue, "reset")}
			>
				<span {...stylex.props(parts.resetLabel)}>Reset to default</span>
				<IconArrowCounterClockwise aria-hidden size="1em" {...stylex.props(parts.resetIcon)} />
			</Menu.Item>
		</Menu.Popup>
	);
}

/** A settings row that opens its choices in a submenu. */
function Setting({
	label,
	value,
	valueIcon,
	sideOffset,
	alignOffset,
	popupStyle = false,
	children,
}: {
	label: string;
	value: ReactNode;
	valueIcon?: ReactNode;
	sideOffset: number;
	alignOffset: number;
	popupStyle?: boolean;
	children: ReactNode;
}) {
	const { latchSubmenu } = useModelSelector("Popup");
	return (
		<Menu.SubmenuRoot onOpenChange={(open) => open && latchSubmenu()}>
			<Menu.SubmenuTrigger openOnHover delay={0} {...stylex.props(parts.settingsRow)}>
				<span {...stylex.props(parts.settingsLabel)}>{label}</span>
				<span {...stylex.props(parts.settingsValue)}>
					<span aria-hidden {...stylex.props(parts.icon)}>
						{valueIcon}
					</span>
					{value}
				</span>
			</Menu.SubmenuTrigger>
			<Menu.Popup
				positionerProps={{
					align: "start",
					side: "inline-end",
					sideOffset,
					alignOffset,
					collisionAvoidance: { side: "shift", align: "shift", fallbackAxisSide: "none" },
				}}
				{...(popupStyle ? stylex.props(parts.popup) : null)}
			>
				{children}
			</Menu.Popup>
		</Menu.SubmenuRoot>
	);
}

export function List({
	groups,
	value,
	onValueChange,
}: {
	groups: readonly ModelSelectorGroup[];
	value: string;
	onValueChange: (value: string) => void;
}) {
	return (
		<Menu.RadioGroup value={value} onValueChange={onValueChange}>
			{groups.map((group, index) => (
				<Fragment key={group.id}>
					{index > 0 ? <Menu.Separator /> : null}
					<Menu.Group>
						<Menu.GroupLabel>{group.label}</Menu.GroupLabel>
						{group.options.map((option) => (
							<Menu.RadioItem
								key={option.value}
								value={option.value}
								disabled={option.disabled}
								{...stylex.props(parts.modelItem)}
							>
								{option.icon ? (
									<span aria-hidden {...stylex.props(parts.modelIcon)}>
										{option.icon}
									</span>
								) : null}
								<span {...stylex.props(parts.modelLabel, !option.icon && parts.copyWithoutIcon)}>
									{option.label}
								</span>
								{option.description ? (
									<span
										{...stylex.props(parts.modelDescription, !option.icon && parts.copyWithoutIcon)}
									>
										{option.description}
									</span>
								) : null}
							</Menu.RadioItem>
						))}
					</Menu.Group>
				</Fragment>
			))}
		</Menu.RadioGroup>
	);
}

const parts = stylex.create({
	popup: {
		minWidth: {
			default: null,
			[breakpoints.sm]: "16rem",
		},
	},
	icon: {
		alignItems: "center",
		display: "inline-flex",
		flexShrink: 0,
		justifyContent: "center",
		height: "1em",
		width: "1em",
	},
	triggerModel: {
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	},
	triggerSetting: {
		overflow: "hidden",
		fontWeight: tokens["--font-weight-regular"],
		opacity: 0.72,
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	},
	settingsRow: {
		[menuItemVars.columns]: "auto minmax(0, 1fr) .5rem",
	},
	settingsLabel: {
		gridColumn: "1",
		minWidth: 0,
	},
	settingsValue: {
		gap: tokens["--space-1"],
		gridColumn: "2",
		overflow: "hidden",
		alignItems: "center",
		color: tokens["--fg-muted"],
		display: "flex",
		fontSize: tokens["--font-size-1"],
		justifyContent: "end",
		letterSpacing: tokens["--letter-spacing-1"],
		textAlign: "end",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	},
	resetItem: {
		[menuItemVars.columns]: "minmax(0, 1fr) auto",
		color: tokens["--fg-muted"],
	},
	resetLabel: {
		gridColumn: "1",
		whiteSpace: "nowrap",
		minWidth: 0,
	},
	resetIcon: {
		gridColumn: "2",
		color: tokens["--fg-muted"],
		justifySelf: "end",
	},
	modelItem: {
		[menuItemVars.columns]: `${tokens["--space-4"]} 1em minmax(0, 1fr)`,
		[menuItemVars.columnGap]: tokens["--space-2"],
		[menuItemVars.minHeight]: "3.375rem",
		[menuItemVars.paddingBlock]: tokens["--space-2"],
	},
	modelIcon: {
		gridColumn: "2",
		gridRow: "1",
		alignItems: "center",
		display: "inline-flex",
		justifyContent: "center",
		height: "1em",
		width: "1em",
	},
	modelLabel: {
		gridColumn: "3",
		gridRow: "1",
		overflow: "hidden",
		color: tokens["--fg"],
		fontSize: tokens["--font-size-2"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	},
	modelDescription: {
		gridColumn: "3",
		gridRow: "2",
		overflow: "hidden",
		color: tokens["--fg-muted"],
		display: {
			default: "none",
			[breakpoints.md]: "block",
		},
		fontSize: tokens["--font-size-1"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
		maxWidth: "160px",
	},
	copyWithoutIcon: {
		gridColumnEnd: "4",
		gridColumnStart: "2",
	},
});

export const ModelSelector = {
	Root,
	Trigger,
	Popup,
	List,
} as const;
