import { useTypographyRoot, type TypographyRootProps } from "@/components/text/text";

export type HeadingProps = TypographyRootProps<"h2">;

export function Heading({
	fontWeight = "semibold",
	size = "5",
	wrap = "balance",
	...props
}: HeadingProps) {
	return useTypographyRoot("h2", { fontWeight, size, wrap, ...props });
}
