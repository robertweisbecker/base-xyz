import { Separator as BaseSeparator } from "@base-ui/react/separator";
import * as stylex from "@stylexjs/stylex";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

export type SeparatorProps = Omit<
	BaseSeparator.Props,
	"color" | "height" | "width" | keyof RootStyleProps
> &
	RootStyleProps;

export function Separator({ orientation = "horizontal", ...props }: SeparatorProps) {
	return (
		<BaseSeparator
			orientation={orientation}
			{...rootProps(props, separatorParts.root, orientationVariants[orientation])}
		/>
	);
}

const separatorParts = stylex.create({
	root: {
		backgroundColor: tokens["--border"],
		flexShrink: 0,
	},
});

const orientationVariants = stylex.create({
	horizontal: {
		height: "1px",
		width: "100%",
	},
	vertical: {
		alignSelf: "stretch",
		minHeight: "1em",
		width: "1px",
	},
});
