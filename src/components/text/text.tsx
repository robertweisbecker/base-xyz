import { useRender } from "@base-ui/react/use-render";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import type { MarginProps } from "@/styles/props/spacing.stylex";
import { resolveTypography, type TypographyProps } from "@/styles/props/typography.stylex";
import {
	textColorStyles,
	typescaleStyles,
	textBaseStyles,
	textTruncationStyles,
	textTabularStyles,
	textWrapStyles,
} from "./text.stylex";
import type {
	TypographyColor,
	TypographyFontFamily,
	TypographyFontWeight,
	TypographySize,
	TypographyWrap,
} from "./text.types";

/** Props shared by Text and Heading on their default `Tag`. */
export type TypographyRootProps<Tag extends "p" | "h2"> = Omit<
	useRender.ComponentProps<Tag>,
	"className" | "color" | "render" | "style" | "xstyle" | keyof MarginProps | keyof TypographyProps
> &
	RootStyleProps & {
		color?: TypographyColor;
		fontFamily?: TypographyFontFamily;
		fontWeight?: TypographyFontWeight;
		textAlign?: TypographyProps["textAlign"];
		render?: useRender.RenderProp;
		size?: TypographySize;
		truncate?: boolean;
		wrap?: TypographyWrap;
	};

export type TextProps = TypographyRootProps<"p"> & { tabular?: boolean };

/** Shared Text/Heading renderer; callers supply their tag and defaults. */
export function useTypographyRoot(
	defaultTagName: "p" | "h2",
	{
		render,
		color = "default",
		fontFamily = "sans",
		fontWeight,
		textAlign,
		size,
		tabular = false,
		truncate = false,
		wrap,
		...props
	}: TypographyRootProps<"p" | "h2"> & { tabular?: boolean },
) {
	return useRender({
		defaultTagName,
		render,
		props: rootProps(
			props,
			textBaseStyles.root,
			size && typescaleStyles[size],
			textColorStyles[color],
			wrap && textWrapStyles[wrap],
			truncate && textTruncationStyles.truncate,
			tabular && textTabularStyles.tabular,
			...resolveTypography({ fontFamily, fontWeight, textAlign }),
		),
	});
}

export function Text({ fontWeight = "regular", size = "2", wrap = "wrap", ...props }: TextProps) {
	return useTypographyRoot("p", { fontWeight, size, wrap, ...props });
}
