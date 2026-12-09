import {
	ColorItem,
	ColorPalette,
	IconGallery,
	IconItem,
	Source,
	Typeset,
} from "@storybook/addon-docs/blocks";
import * as stylex from "@stylexjs/stylex";
import {
	IconArrowRight,
	IconCircleCheckFill,
	IconInfoFill,
	IconPlus,
	IconSearch,
	IconWarningFill,
} from "fyicons";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/button/button";
import { Code } from "@/components/code/code";
import { Heading } from "@/components/heading/heading";
import { Box, Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import {
	fontFamilyStyles,
	headingStyles,
	textStyles,
	typescaleStyles,
} from "@/components/text/text.stylex";
import type { SpaceStep } from "@/styles/props/spacing.stylex";
import { ThemeProvider } from "@/theme";
import { tokens } from "@/theme/tokens.stylex";

export function DesignSystemPage() {
	return (
		<Stack className="sb-unstyled" gap={12} maxWidth="1120px" mx="auto" render={<article />}>
			<Stack gap={3}>
				<Heading render={<h1 />} size="8">
					Design system
				</Heading>
				<Text color="muted" size="3">
					Tokens and foundations for color, typography, spacing, shape, depth, motion, and
					iconography.
				</Text>
			</Stack>
			<Category
				title="Color"
				description="Semantic tokens describe a role instead of a fixed value, so the same component code adapts across light and dark themes."
				code={colorSource}
			>
				{(["light", "dark"] as const).map((mode) => (
					<Specimen key={mode} label={`Semantic palette · ${mode} theme`} fill>
						<ThemeProvider aria-label={`${mode} theme palette`} mode={mode} render={<section />}>
							<ColorPalette>
								{semanticPalette.map(({ title, subtitle, colors }) => (
									<ColorItem key={title} title={title} subtitle={subtitle} colors={colors} />
								))}
							</ColorPalette>
						</ThemeProvider>
					</Specimen>
				))}
				<Specimen label="Primitive ramps · prefer semantic tokens in product UI" fill>
					<ColorPalette>
						{primitiveRamps.map(({ title, subtitle, steps }) => (
							<ColorItem
								key={title}
								title={title}
								subtitle={subtitle}
								colors={Object.fromEntries(
									steps.map((step) => [step, tokens[`--color-gray-${step}`]]),
								)}
							/>
						))}
					</ColorPalette>
				</Specimen>
			</Category>
			<Category
				title="Typography"
				description="A compact semantic type scale pairs each font size with line-height and letter-spacing tokens."
				code={typographySource}
			>
				<Specimen label="Size scale" fill>
					<Typeset
						fontFamily={tokens["--font-family-sans"]}
						fontSizes={typeScale}
						fontWeight={400}
						sampleText="Build clear interfaces from a small set of deliberate choices."
					/>
				</Specimen>
				<Specimen label="Family composites: a family style with a scale step">
					{(["sans", "serif", "mono"] as const).map((family) => (
						<TypeRole
							key={family}
							token={`fontFamilyStyles.${family} · typescaleStyles.3`}
							style={[fontFamilyStyles[family], typescaleStyles["3"]]}
						>
							{family === "mono"
								? "const clarity = system.compose();"
								: "Clear tools make complex work feel lighter."}
						</TypeRole>
					))}
				</Specimen>
				<Specimen label="Semantic roles">
					{semanticRoles.map(([token, style, sample]) => (
						<TypeRole key={token} token={token} style={style}>
							{sample}
						</TypeRole>
					))}
				</Specimen>
				<Specimen label="Weight scale: regular for reading, medium for controls, semibold for hierarchy">
					{(
						[
							[400, "Regular 400 · Long-form copy"],
							[500, "Medium 500 · Controls and labels"],
							[600, "Semibold 600 · Titles and emphasis"],
						] as const
					).map(([fontWeight, sampleText]) => (
						<Typeset
							key={fontWeight}
							fontFamily={tokens["--font-family-sans"]}
							fontSizes={["1.125rem"]}
							fontWeight={fontWeight}
							sampleText={sampleText}
						/>
					))}
				</Specimen>
			</Category>
			<Category
				title="Spacing & shape"
				description="A 0.25rem-based spacing scale and a restrained radius family for rhythm and concentricity."
				code={spacingSource}
			>
				<Specimen label="Spacing scale, rendered at the token width">
					{spacingSteps.map(([step, usage]) => (
						<TokenRow key={step} token={`--space-${String(step).replace(".", "-")}`} usage={usage}>
							<Box bg="primary" height={2} radius="full" width={step} />
						</TokenRow>
					))}
				</Specimen>
				<Specimen label="Container sizes">
					{containerSizes.map(([size, usage]) => (
						<TokenRow key={size} token={`--size-container-${size}`} usage={usage} />
					))}
				</Specimen>
				<Specimen label="Radius scale">
					<Stack align="center" gap={4} orientation="horizontal" wrap="wrap">
						{(["xxs", "xs", "sm", "md", "lg", "xl", "full"] as const).map((radius) => (
							<Stack key={radius} align="center" gap={2}>
								<Box
									bg="surfaceSubtle"
									borderColor="default"
									borderStyle="solid"
									height={16}
									radius={radius}
									width={16}
								/>
								<Code>{`--radius-${radius}`}</Code>
							</Stack>
						))}
					</Stack>
				</Specimen>
			</Category>
			<Category
				title="Depth & motion"
				description="Elevation and movement clarify hierarchy, continuity, and feedback without becoming the focus of the interface."
				code={depthSource}
			>
				<Specimen label="Elevation: apply the lowest shadow that communicates the separation">
					<Stack gap={4} orientation="horizontal" wrap="wrap">
						{(["sm", "md", "lg"] as const).map((shadow) => (
							<Box key={shadow} bg="surface" p={6} radius="md" shadow={shadow}>
								<Code>{`--shadow-${shadow}`}</Code>
							</Box>
						))}
					</Stack>
				</Specimen>
				<MotionSpecimen />
				<Specimen label="Layering: named zIndex constants for escaped surfaces">
					{layers.map(([layer, value, usage]) => (
						<TokenRow key={layer} token={`zIndex.${layer} · ${value}`} usage={usage} />
					))}
				</Specimen>
			</Category>
			<Category
				title="Iconography"
				description="FYIcons provides the core interface symbols. Pair unfamiliar symbols with text; use 16–20px icons inside controls."
				code={iconSource}
			>
				<Specimen label="Core interface symbols" fill>
					<IconGallery>
						{icons.map(([name, Icon]) => (
							<IconItem key={name} name={name}>
								<Icon aria-label={name} size={28} />
							</IconItem>
						))}
					</IconGallery>
				</Specimen>
				<Specimen label="Sizing: outline for actions, fill for status">
					<Stack align="center" gap={6} orientation="horizontal">
						<IconSearch aria-hidden size={16} />
						<IconArrowRight aria-hidden size={20} />
						<IconCircleCheckFill aria-hidden size={24} />
					</Stack>
				</Specimen>
			</Category>
		</Stack>
	);
}

function Category({
	children,
	code,
	description,
	title,
}: {
	children: ReactNode;
	code: string;
	description: string;
	title: string;
}) {
	return (
		<Stack gap={6} render={<section />}>
			<Stack gap={2}>
				<Heading render={<h2 />} size="6">
					{title}
				</Heading>
				<Text color="muted">{description}</Text>
			</Stack>
			<Specimens>
				{children}
				<Specimen label="Using the tokens" fill>
					<Source code={code} language="tsx" />
				</Specimen>
			</Specimens>
		</Stack>
	);
}

function TokenRow({
	children,
	token,
	usage,
}: {
	children?: ReactNode;
	token: string;
	usage: string;
}) {
	return (
		<Stack align="center" gap={3} orientation="horizontal">
			<Code>{token}</Code>
			{children}
			<Text color="muted" size="1">
				{usage}
			</Text>
		</Stack>
	);
}

function TypeRole({
	children,
	style,
	token,
}: {
	children: ReactNode;
	style: stylex.StyleXStyles;
	token: string;
}) {
	return (
		<Stack gap={1}>
			<Code>{token}</Code>
			<div {...stylex.props(style)}>{children}</div>
		</Stack>
	);
}

function MotionSpecimen() {
	const [playing, setPlaying] = useState(false);
	return (
		<Specimen label="Duration and easing: reduced-motion preferences remove the travel" fill>
			<Button
				endSlot={<IconArrowRight aria-hidden size="1em" />}
				onClick={() => setPlaying(!playing)}
			>
				{playing ? "Reset" : "Play motion"}
			</Button>
			{(["quick", "short", "medium", "content"] as const).map((duration) => (
				<TokenRow
					key={duration}
					token={`--motion-duration-${duration}`}
					usage={motionUsage[duration]}
				>
					<span {...stylex.props(motionStyles.track)}>
						<span
							{...stylex.props(
								motionStyles.dot,
								motionStyles[duration],
								playing && motionStyles.active,
							)}
						/>
					</span>
				</TokenRow>
			))}
			<TokenRow token="--motion-ease-out" usage="General interaction" />
			<TokenRow token="--motion-ease-smooth-out" usage="Content movement" />
		</Specimen>
	);
}

const motionUsage = {
	quick: "Pressed and hover feedback",
	short: "Menus and compact popups",
	medium: "Standard state transitions",
	content: "Content entering or changing",
};

const semanticPalette: { title: string; subtitle: string; colors: Record<string, string> }[] = [
	{
		title: "Surfaces",
		subtitle: "Page and container elevation",
		colors: {
			canvas: tokens["--canvas"],
			surface: tokens["--surface"],
			raised: tokens["--elevated"],
			subtle: tokens["--surface-subtle"],
		},
	},
	{
		title: "Content",
		subtitle: "Default, quiet, and emphasized text",
		colors: {
			text: tokens["--fg"],
			muted: tokens["--fg-muted"],
			accent: tokens["--fg-accent"],
			inverse: tokens["--fg-inverse"],
		},
	},
	{
		title: "Boundaries",
		subtitle: "Dividers, control borders, and focus",
		colors: {
			border: tokens["--border"],
			strong: tokens["--border-input"],
			focus: tokens["--focus"],
		},
	},
	{
		title: "Interaction",
		subtitle: "Primary actions and hover feedback",
		colors: {
			accent: tokens["--bg-primary"],
			hover: tokens["--bg-primary-highlight"],
			soft: tokens["--bg-accent"],
			contrast: tokens["--fg-accent-contrast"],
		},
	},
	{
		title: "Feedback",
		subtitle: "Destructive and successful outcomes",
		colors: {
			"error-primary": tokens["--bg-error-primary"],
			error: tokens["--bg-error"],
			"success-primary": tokens["--bg-success-primary"],
			success: tokens["--bg-success"],
		},
	},
];

const primitiveRamps = [
	{
		title: "Gray / Surface",
		subtitle: "Canvas, surfaces, and disabled states",
		steps: ["s1", "s2", "s3"],
	},
	{ title: "Gray / Component", subtitle: "Neutral component states", steps: ["c1", "c2", "c3"] },
	{ title: "Borders", subtitle: "Borders, outlines, and separators", steps: ["b1", "b2", "b3"] },
	{ title: "Primary", subtitle: "Primary button states", steps: ["p1", "p2", "p3", "p4"] },
	{ title: "Text", subtitle: "Text colors", steps: ["t1", "t2", "t3"] },
] as const;

const typeScale = [
	"0.75rem",
	"0.875rem",
	"1rem",
	"1.125rem",
	"1.25rem",
	"1.5rem",
	"1.75rem",
	"2.1875rem",
	"3.75rem",
];

const semanticRoles = [
	["textStyles.display", textStyles.display, "Design systems, clearly expressed."],
	['headingStyles["6"]', headingStyles["6"], "Workspace activity"],
	["textStyles.label", textStyles.label, "Create workspace"],
	["textStyles.body", textStyles.body, "Invite collaborators and keep decisions in one place."],
	["textStyles.supporting", textStyles.supporting, "Updated two minutes ago"],
] as const;

const spacingSteps: [SpaceStep, string][] = [
	[0, "Remove token spacing"],
	[1, "Fine alignment"],
	[1.5, "Optical adjustment"],
	[2, "Icon and label"],
	[2.5, "Compact control rhythm"],
	[3, "Related controls"],
	[4, "Compact inset"],
	[5, "Form rhythm"],
	[6, "Card inset"],
	[7, "Roomy control rhythm"],
	[8, "Section grouping"],
	[9, "Large control rhythm"],
	[10, "Panel spacing"],
	[12, "Major separation"],
	[16, "Page sections"],
];

const containerSizes = [
	["xs", "Compact panels"],
	["sm", "Narrow forms"],
	["md", "Dialogs"],
	["lg", "Reading panels"],
	["xl", "Wide forms"],
	["2xl", "Content panels"],
	["3xl", "Page sections"],
] as const;

const layers = [
	["base", 0, "Normal content"],
	["sticky", 100, "Sticky navigation"],
	["modalBackdrop", 200, "Modal scrim"],
	["modal", 300, "Modal content"],
	["alertBackdrop", 400, "Nested alert scrim"],
	["alert", 500, "Nested confirmation"],
	["popup", 600, "Menus and popovers"],
	["tooltip", 700, "Transient labels"],
	["toast", 800, "Global feedback"],
] as const;

const icons = [
	["Search", IconSearch],
	["Add", IconPlus],
	["Continue", IconArrowRight],
	["Success", IconCircleCheckFill],
	["Information", IconInfoFill],
	["Warning", IconWarningFill],
] as const;

const colorSource = `const styles = stylex.create({
  card: { backgroundColor: tokens["--surface"], borderColor: tokens["--border"], color: tokens["--fg"] },
  action: { backgroundColor: tokens["--bg-primary"], color: tokens["--fg-accent-contrast"] },
});`;

const typographySource = `<h2 {...stylex.props(typescaleStyles["4"], fontWeightStyles.semibold)}>Workspace activity</h2>
<code {...stylex.props(fontFamilyStyles.mono, typescaleStyles["2"])}>npm run build</code>`;

const spacingSource = `const styles = stylex.create({
  card: { borderRadius: tokens["--radius-md"], padding: tokens["--space-6"] },
  controlRow: { display: "flex", gap: tokens["--space-3"] },
});`;

const depthSource = `const styles = stylex.create({
  popup: {
    boxShadow: tokens["--shadow-md"],
    transitionDuration: tokens["--motion-duration-short"],
    transitionTimingFunction: tokens["--motion-ease-out"],
    zIndex: zIndex.popup,
  },
});`;

const iconSource = `<Button endSlot={<IconArrowRight aria-hidden size="1em" />}>Continue</Button>`;

const motionStyles = stylex.create({
	track: {
		padding: "3px",
		borderRadius: tokens["--radius-full"],
		backgroundColor: tokens["--surface-subtle"],
		display: "block",
		position: "relative",
		height: "20px",
		width: "16rem",
	},
	dot: {
		borderRadius: tokens["--radius-full"],
		backgroundColor: tokens["--bg-primary"],
		display: "block",
		insetInlineStart: "0",
		position: "absolute",
		transitionProperty: "inset-inline-start",
		transitionTimingFunction: tokens["--motion-ease-out"],
		height: "14px",
		width: "14px",
	},
	active: { insetInlineStart: "calc(100% - 14px)" },
	quick: { transitionDuration: tokens["--motion-duration-quick"] },
	short: { transitionDuration: tokens["--motion-duration-short"] },
	medium: { transitionDuration: tokens["--motion-duration-medium"] },
	content: { transitionDuration: tokens["--motion-duration-content"] },
});
