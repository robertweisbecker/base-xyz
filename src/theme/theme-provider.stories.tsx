import type { Meta, StoryObj } from "@storybook/react-vite";
import * as stylex from "@stylexjs/stylex";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { Box, Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { tokens } from "@/theme/tokens.stylex";
import { ThemeProvider, useTheme } from "./index";

const meta = {
	title: "Design system/Theme provider",
	component: ThemeProvider,
	args: {
		children: "Theme-aware content",
		mode: "system",
		theme: "default",
	},
	argTypes: {
		mode: { control: "inline-radio", options: ["system", "light", "dark"] },
		theme: { control: "inline-radio", options: ["default", "mp"] },
	},
	parameters: {
		docs: {
			description: {
				component:
					"Provides theme state through React context and CSS variables through a real DOM host. Use render to adopt an existing semantic or layout element. Portals inherit from their DOM container: body-level portals use the root theme, while nested-theme portals need a container inside that themed host.",
			},
		},
		layout: "centered",
	},
} satisfies Meta<typeof ThemeProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
	render: ({ children, mode, theme }) => (
		<ThemeProvider
			mode={mode}
			render={<section aria-label="Theme preview" />}
			style={verificationStyles.preview}
			theme={theme}
		>
			<span {...stylex.props(verificationStyles.swatch)} />
			{children}
		</ThemeProvider>
	),
};

export const Contract: Story = {
	parameters: { controls: { disable: true } },
	render: () => <ContractFixture />,
};

const rampSteps = ["S1", "C1", "P1", "P2", "T1"] as const;

export const StatusRamps: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<ThemeProvider
			aria-label="MP light status ramps"
			data-testid="mp-light-ramps"
			mode="light"
			render={<section />}
			theme="mp"
		>
			<Specimens>
				{(["error", "success", "warning"] as const).map((ramp) => (
					<Specimen key={ramp} label={ramp}>
						<Stack data-ramp={ramp} gap={1} orientation="horizontal">
							{rampSteps.map((step) => (
								<Box
									key={step}
									aria-label={`${ramp} ${step.toLowerCase()}`}
									bg={`${ramp}${step}`}
									data-step={step.toLowerCase()}
									height={8}
									radius="xs"
									role="img"
									width={8}
								/>
							))}
						</Stack>
					</Specimen>
				))}
			</Specimens>
		</ThemeProvider>
	),
};

export const MultipleRoots: Story = {
	parameters: { controls: { disable: true } },
	render: () => <MultipleRootsFixture />,
};

function MultipleRootsFixture() {
	return (
		<Stack gap={4}>
			<IndependentRoot label="First" />
			<IndependentRoot label="Second" />
		</Stack>
	);
}

/** A separate React root whose root-level provider registers its own document theme. */
function IndependentRoot({ label }: { label: "First" | "Second" }) {
	const container = useRef<HTMLDivElement>(null);
	const root = useRef<Root | null>(null);
	const name = label.toLowerCase();
	const unmount = () => {
		root.current?.unmount();
		root.current = null;
	};

	useLayoutEffect(() => {
		if (!container.current) return;
		root.current = createRoot(container.current);
		root.current.render(
			<ThemeProvider data-testid={`${name}-independent-root`} mode="light" theme="mp">
				{label} root
			</ThemeProvider>,
		);
		return unmount;
	}, [label, name]);

	return (
		<>
			<div ref={container} />
			<button data-testid={`unmount-${name}-root`} type="button" onClick={unmount}>
				Unmount {name} root
			</button>
		</>
	);
}

function ContractFixture() {
	const renderRef = useRef<HTMLElement>(null);
	const providerRef = useRef<HTMLElement>(null);
	const [providerClicks, setProviderClicks] = useState(0);
	const [renderClicks, setRenderClicks] = useState(0);
	const [refsMerged, setRefsMerged] = useState(false);

	useLayoutEffect(() => {
		setRefsMerged(renderRef.current !== null && renderRef.current === providerRef.current);
	}, []);

	return (
		<Stack gap={4}>
			<ThemeSnapshot testId="outer-theme-context" />
			<ThemeProvider
				ref={providerRef}
				data-testid="custom-theme-host"
				mode="light"
				onClick={() => setProviderClicks((count) => count + 1)}
				render={
					<main
						ref={renderRef}
						aria-label="Custom theme host"
						onClick={() => setRenderClicks((count) => count + 1)}
					/>
				}
				style={verificationStyles.callerOverride}
				theme="mp"
			>
				<Stack align="center" data-testid="custom-theme-content" gap={2} orientation="horizontal">
					<span data-testid="custom-accent" {...stylex.props(verificationStyles.swatch)} />
					<Box bg="errorS1" data-testid="custom-error-s1" render={<span />} />
					<span
						data-testid="warning-reference"
						{...stylex.props(verificationStyles.warningReference)}
					/>
					<ThemeSnapshot />
					<span data-testid="merged-refs" data-value={String(refsMerged)}>
						{String(refsMerged)}
					</span>
					<span
						data-testid="merged-events"
						data-provider-clicks={providerClicks}
						data-render-clicks={renderClicks}
					>
						{`${renderClicks}:${providerClicks}`}
					</span>
					<PortalFixture />
					<ThemeProvider
						data-testid="nested-default-host"
						render={<section aria-label="Nested default theme" />}
						theme="default"
					>
						<span
							data-testid="nested-default-accent"
							{...stylex.props(verificationStyles.swatch)}
						/>
						<Box bg="errorS1" data-testid="nested-default-error-s1" render={<span />} />
						<ThemeSnapshot />
					</ThemeProvider>
				</Stack>
			</ThemeProvider>

			<ThemeProvider data-testid="fallback-theme-host">
				<Stack align="center" data-testid="fallback-theme-content" gap={2} orientation="horizontal">
					<span data-testid="fallback-accent" {...stylex.props(verificationStyles.swatch)} />
					<ThemeSnapshot />
				</Stack>
			</ThemeProvider>

			<ThemeProvider data-testid="default-light-theme-host" mode="light" theme="default">
				<span data-testid="default-light-accent" {...stylex.props(verificationStyles.swatch)} />
				<Box bg="errorS1" data-testid="default-light-error-s1" render={<span />} />
			</ThemeProvider>
		</Stack>
	);
}

function PortalFixture() {
	const [container, setContainer] = useState<HTMLDivElement | null>(null);
	return (
		<>
			<div ref={setContainer} data-testid="nested-portal-container" />
			{typeof document === "undefined"
				? null
				: createPortal(
						<span data-testid="body-portal-accent" {...stylex.props(verificationStyles.swatch)} />,
						document.body,
					)}
			{container
				? createPortal(
						<span
							data-testid="nested-portal-accent"
							{...stylex.props(verificationStyles.swatch)}
						/>,
						container,
					)
				: null}
		</>
	);
}

function ThemeSnapshot({ testId = "theme-context" }: { testId?: string }) {
	const { mode, resolvedMode, theme } = useTheme();
	return (
		<span
			data-testid={testId}
			data-mode={mode}
			data-resolved-mode={resolvedMode}
			data-theme={theme}
		/>
	);
}

const verificationStyles = stylex.create({
	callerOverride: {
		color: tokens["--bg-warning-primary"],
	},
	preview: {
		padding: tokens["--space-4"],
		borderColor: tokens["--border"],
		borderRadius: tokens["--radius-md"],
		borderStyle: "solid",
		borderWidth: 1,
		gap: tokens["--space-3"],
		alignItems: "center",
		backgroundColor: tokens["--surface"],
		display: "flex",
	},
	swatch: {
		borderRadius: tokens["--radius-full"],
		backgroundColor: tokens["--bg-primary"],
		display: "inline-block",
		height: tokens["--space-4"],
		width: tokens["--space-4"],
	},
	warningReference: {
		backgroundColor: tokens["--bg-warning-primary"],
		display: "inline-block",
		height: 1,
		width: 1,
	},
});
