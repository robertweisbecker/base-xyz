import * as stylex from "@stylexjs/stylex";
import {
	createContext,
	type ComponentProps,
	useContext,
	useId,
	useLayoutEffect,
	useState,
} from "react";
import { Card } from "@/components";
import { DescriptionList } from "@/components/description-list/description-list";
import { tokens } from "@/theme/tokens.stylex";
import { styledPart } from "../styled-part";

const parts = stylex.create({
	root: {
		width: "100%",
	},
	header: {
		gap: tokens["--space-1"],
		alignItems: "baseline",
		display: "flex",
		flexDirection: "row",
		justifyContent: "space-between",
	},
	title: {
		fontSize: tokens["--font-size-3"],
		letterSpacing: tokens["--letter-spacing-3"],
		lineHeight: tokens["--line-height-3"],
	},
	description: {
		fontSize: tokens["--font-size-2"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
		maxWidth: "38ch",
	},
	content: {
		gap: tokens["--space-4"],
		display: "flex",
		flexDirection: "column",
	},
	summary: {
		padding: tokens["--space-2"],
		borderRadius: tokens["--radius-md"],
		gap: tokens["--space-3"],
		alignItems: "flex-start",
		backgroundImage: `linear-gradient(to bottom right, ${tokens["--surface-subtle"]}, transparent)`,
		display: "flex",
	},
	icon: {
		borderRadius: tokens["--radius-sm"],
		alignItems: "center",
		backgroundColor: tokens["--elevated"],
		boxShadow: tokens["--shadow-sm"],
		color: tokens["--fg-subtle"],
		display: "flex",
		flexShrink: 0,
		justifyContent: "center",
		height: tokens["--space-6"],
		width: tokens["--space-6"],
	},
	summaryContent: {
		gap: 0,
		display: "flex",
		flexDirection: "column",
		minWidth: 0,
	},
	action: {
		color: tokens["--fg"],
		fontSize: tokens["--font-size-2"],
		fontWeight: tokens["--font-weight-medium"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
	},
	actionDescription: {
		color: tokens["--fg-muted"],
		fontSize: tokens["--font-size-2"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
	},
	footer: {
		margin: 0,
		borderRadius: 0,
		paddingBlock: tokens["--space-3"],
		paddingInline: tokens["--space-5"],
		backgroundColor: "transparent",
		borderBlockStartColor: tokens["--border"],
		borderBlockStartStyle: "solid",
		borderBlockStartWidth: "1px",
	},
	actions: {
		gap: tokens["--space-2"],
		alignItems: "center",
		display: "flex",
		marginInlineStart: "auto",
	},
});

const TitleContext = createContext<{
	titleId: string;
	setTitleId: (id: string | undefined) => void;
} | null>(null);

export function Root({
	"aria-labelledby": ariaLabelledBy,
	role = "group",
	xstyle,
	variant = "outline",
	...props
}: ComponentProps<typeof Card.Root>) {
	const generatedTitleId = useId();
	const [titleId = generatedTitleId, setTitleId] = useState<string>();

	return (
		<TitleContext.Provider value={{ titleId, setTitleId }}>
			<Card.Root
				aria-labelledby={ariaLabelledBy ?? titleId}
				role={role}
				xstyle={[parts.root, xstyle]}
				variant={variant}
				{...props}
			/>
		</TitleContext.Provider>
	);
}

export function Header({ xstyle, ...props }: ComponentProps<typeof Card.Header>) {
	return <Card.Header xstyle={[parts.header, xstyle]} {...props} />;
}

export function Title({ id, xstyle, ...props }: ComponentProps<typeof Card.Title>) {
	const context = useContext(TitleContext);
	const setTitleId = context?.setTitleId;
	// A caller-supplied id replaces the generated one in Root's labelledby relationship.
	useLayoutEffect(() => {
		setTitleId?.(id);
		return () => setTitleId?.(undefined);
	}, [id, setTitleId]);

	return <Card.Title id={id ?? context?.titleId} xstyle={[parts.title, xstyle]} {...props} />;
}

export function Description({ xstyle, ...props }: ComponentProps<typeof Card.Description>) {
	return <Card.Description xstyle={[parts.description, xstyle]} {...props} />;
}

export function Content({ xstyle, ...props }: ComponentProps<typeof Card.Content>) {
	return <Card.Content xstyle={[parts.content, xstyle]} {...props} />;
}

export const Summary = styledPart("div", parts.summary);
export const Icon = styledPart("div", parts.icon);
export const SummaryContent = styledPart("div", parts.summaryContent);
export const Action = styledPart("div", parts.action);
export const ActionDescription = styledPart("div", parts.actionDescription);
export const Details = DescriptionList.Root;
export const Detail = DescriptionList.Item;
export const DetailLabel = DescriptionList.Label;
export const DetailValue = DescriptionList.Value;

export function Footer({ xstyle, ...props }: ComponentProps<typeof Card.Footer>) {
	return <Card.Footer xstyle={[parts.footer, xstyle]} {...props} />;
}

export const Actions = styledPart("div", parts.actions);

export const AgentActionApproval = {
	Root,
	Header,
	Title,
	Description,
	Content,
	Summary,
	Icon,
	SummaryContent,
	Action,
	ActionDescription,
	Details,
	Detail,
	DetailLabel,
	DetailValue,
	Footer,
	Actions,
} as const;
