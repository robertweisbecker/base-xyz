import type { ReactNode } from "react";
import { Label } from "@/components/label/label";
import { Stack } from "@/components/layout/layout";

/** Story row: a leading checkbox or radio and its item label, clickable as one label. */
export function ChoiceLabel({ children }: { children: ReactNode }) {
	return (
		<Stack render={<Label variant="item" />} orientation="horizontal" align="start" gap={2}>
			{children}
		</Stack>
	);
}
