import { Input as InputBase } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { fieldInputStyles } from "@/components/field/field.stylex";
import type { FieldSize } from "@/components/field/field.types";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import { focusRing } from "@/styles/recipes/focus";

export type TextFieldProps = Omit<
	ComponentProps<typeof InputBase>,
	"color" | "height" | "size" | "width" | keyof RootStyleProps
> &
	RootStyleProps & { size?: FieldSize };

export function TextField({ size = "md", ...props }: TextFieldProps) {
	return <InputBase {...rootProps(props, fieldInputStyles[size], focusRing.inset)} />;
}
