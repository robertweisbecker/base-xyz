import type { ReactNode } from "react";
import { getButtonSlotStyleProps, type ButtonSize, type ButtonVariant } from "./button.stylex";

export function renderButtonSlot(
	slot: ReactNode,
	role: "start" | "end" | "loading",
	size: ButtonSize,
	variant: ButtonVariant,
	iconOnly: boolean,
) {
	if (slot == null || typeof slot === "boolean") return null;
	return <span {...getButtonSlotStyleProps(role, size, variant, iconOnly)}>{slot}</span>;
}
