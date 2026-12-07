import { useRender } from "@base-ui/react/use-render";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import { Heading, type HeadingProps } from "@/components/heading/heading";
import { Text, type TextProps } from "@/components/text/text";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import type { MarginProps } from "@/styles/props/spacing.stylex";
import { tokens } from "@/theme/tokens.stylex";
import { cardVars } from "./card-vars.stylex";

type StyledPartProps<T> = Omit<T, "className" | "style"> & BaseStyleProps & { className?: string };

export type CardVariant = "elevated" | "muted" | "outline";
export type CardSize = keyof typeof cardSizeVariants;

export type CardRootProps = Omit<useRender.ComponentProps<"div">, keyof RootStyleProps> &
	RootStyleProps & {
		size?: CardSize;
		variant?: CardVariant;
	};
export type CardHeaderProps = StyledPartProps<ComponentProps<"div">>;
export type CardFooterProps = StyledPartProps<ComponentProps<"div">>;
export type CardContentProps = StyledPartProps<ComponentProps<"div">>;
export type CardTitleProps = Omit<HeadingProps, keyof MarginProps>;
export type CardDescriptionProps = Omit<TextProps, keyof MarginProps>;

export function Root({ ref, render, size = "md", variant = "elevated", ...props }: CardRootProps) {
	return useRender({
		defaultTagName: "div",
		ref,
		render,
		props: rootProps(props, cardParts.root, cardSizeVariants[size], cardVariants[variant]),
	});
}

export function Header(props: CardHeaderProps) {
	return <div {...rootProps(props, cardParts.header)} />;
}

export function Title(props: CardTitleProps) {
	return <Heading render={<h3 />} size="3" {...props} />;
}

export function Description(props: CardDescriptionProps) {
	return <Text size="2" color="muted" {...props} />;
}

export function Content(props: CardContentProps) {
	return <div {...rootProps(props, cardParts.content)} />;
}

export function Footer(props: CardFooterProps) {
	return <div {...rootProps(props, cardParts.footer)} />;
}

const cardParts = stylex.create({
	root: {
		borderRadius: tokens["--radius-lg"],
		gap: tokens["--space-1"],
		overflow: "hidden",
		color: tokens["--fg"],
		display: "flex",
		flexDirection: "column",
		isolation: "isolate",
	},
	header: {
		gap: cardVars.headerGap,
		paddingInline: cardVars.headerPaddingInline,
		display: "flex",
		flexDirection: "column",
		paddingBlockEnd: `calc(${cardVars.headerPaddingBlock} / 1.5)`,
		paddingBlockStart: cardVars.headerPaddingBlock,
		paddingInlineEnd: cardVars.headerPaddingBlock,
	},
	content: {
		paddingBlock: cardVars.contentPaddingBlock,
		paddingInline: cardVars.contentPaddingInline,
		fontSize: cardVars.contentFontSize,
		letterSpacing: cardVars.contentLetterSpacing,
		lineHeight: cardVars.contentLineHeight,
	},
	footer: {
		gap: tokens["--space-3"],
		paddingBlock: cardVars.footerPaddingBlock,
		paddingInline: cardVars.footerPaddingInline,
		alignItems: "center",
		borderEndEndRadius: "inherit",
		borderEndStartRadius: "inherit",
		display: "flex",
		justifyContent: "flex-end",
	},
});

const cardSizeVariants = stylex.create({
	sm: {
		[cardVars.contentFontSize]: tokens["--font-size-1"],
		[cardVars.contentLetterSpacing]: tokens["--letter-spacing-1"],
		[cardVars.contentLineHeight]: tokens["--line-height-1"],
		[cardVars.contentPaddingBlock]: tokens["--space-2"],
		[cardVars.contentPaddingInline]: tokens["--space-4"],
		[cardVars.footerPaddingBlock]: tokens["--space-2"],
		[cardVars.footerPaddingInline]: tokens["--space-2"],
		[cardVars.headerGap]: tokens["--space-1"],
		[cardVars.headerPaddingBlock]: tokens["--space-2"],
		[cardVars.headerPaddingInline]: tokens["--space-4"],
	},
	md: {
		[cardVars.contentFontSize]: tokens["--font-size-2"],
		[cardVars.contentLetterSpacing]: tokens["--letter-spacing-2"],
		[cardVars.contentLineHeight]: tokens["--line-height-2"],
		[cardVars.contentPaddingBlock]: tokens["--space-3"],
		[cardVars.contentPaddingInline]: tokens["--space-5"],
		[cardVars.footerPaddingBlock]: tokens["--space-3"],
		[cardVars.footerPaddingInline]: tokens["--space-3"],
		[cardVars.headerGap]: tokens["--space-1"],
		[cardVars.headerPaddingBlock]: tokens["--space-3"],
		[cardVars.headerPaddingInline]: tokens["--space-5"],
	},
	lg: {
		[cardVars.contentFontSize]: tokens["--font-size-3"],
		[cardVars.contentLetterSpacing]: tokens["--letter-spacing-3"],
		[cardVars.contentLineHeight]: tokens["--line-height-3"],
		[cardVars.contentPaddingBlock]: tokens["--space-4"],
		[cardVars.contentPaddingInline]: tokens["--space-6"],
		[cardVars.footerPaddingBlock]: tokens["--space-4"],
		[cardVars.footerPaddingInline]: tokens["--space-4"],
		[cardVars.headerGap]: tokens["--space-1"],
		[cardVars.headerPaddingBlock]: tokens["--space-4"],
		[cardVars.headerPaddingInline]: tokens["--space-6"],
	},
});

const cardVariants = stylex.create({
	elevated: {
		borderWidth: 0,
		backgroundColor: tokens["--panel"],
		boxShadow: tokens["--shadow-sm"],
	},
	outline: {
		borderColor: tokens["--border-opaque"],
		borderStyle: "solid",
		borderWidth: "1px",
		backgroundColor: tokens["--page"],
		boxShadow: "none",
	},
	muted: {
		backgroundColor: tokens["--surface-subtle"],
	},
});

export const Card = {
	Root,
	Header,
	Title,
	Description,
	Content,
	Footer,
} as const;
