import type { ReactNode } from "react";
import { Heading } from "@/components/heading/heading";
import { Stack } from "@/components/layout/layout";

type SpecimenProps = {
	label: string;
	children: ReactNode;
	/** Stretch children to the full story width (tables, fields) instead of their content width. */
	fill?: boolean;
};

/** Shared story layout: labeled specimens stacked with one spacing rhythm. */
export function Specimens({ children }: { children: ReactNode }) {
	return <Stack gap={8}>{children}</Stack>;
}

/** One labeled comparison. The label follows the repository's metadata typography. */
export function Specimen({ label, children, fill = false }: SpecimenProps) {
	return (
		<Stack align={fill ? "stretch" : "start"} gap={3}>
			<Heading size="1" color="muted" fontWeight="regular">
				{label}
			</Heading>
			{children}
		</Stack>
	);
}
