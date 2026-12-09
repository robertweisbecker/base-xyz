import { IconCheck, IconCopy } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import { type ReactNode, useId, useState } from "react";
import { Button, IconButton, type ButtonProps } from "@/components/button/button";
import { Toast } from "@/components/toast";
import { iconSwapTransition } from "@/styles/recipes/transitions";

export type CopyButtonProps = Omit<ButtonProps, "children"> & {
	value: string;
	children?: ReactNode;
	tooltip?: string;
};

export function CopyButton(props: CopyButtonProps) {
	const [toastManager] = useState(() => Toast.createAnchoredToastManager());

	return (
		<Toast.AnchoredProvider toastManager={toastManager} timeout={1600}>
			<CopyButtonControl {...props} />
		</Toast.AnchoredProvider>
	);
}

const feedback = {
	success: { description: "Copied!", timeout: 1600, tone: "neutral" },
	error: { description: "Couldn’t copy", timeout: 2400, tone: "error" },
} as const;

function CopyButtonControl({
	value,
	children,
	"aria-label": ariaLabel,
	onClick,
	shape,
	tooltip = "Copy to clipboard",
	...props
}: CopyButtonProps) {
	const manager = Toast.useAnchoredToastManager();
	const toastId = useId();
	const [copied, setCopied] = useState(false);

	async function handleClick(event: Parameters<NonNullable<ButtonProps["onClick"]>>[0]) {
		onClick?.(event);
		if (event.defaultPrevented) return;

		const anchor = event.currentTarget;
		setCopied(true);
		const status = await Promise.resolve()
			.then(() => navigator.clipboard.writeText(value))
			.then(
				() => "success" as const,
				() => "error" as const,
			);
		if (status === "error") setCopied(false);
		const { description, timeout, tone } = feedback[status];
		manager.add({
			id: toastId,
			description,
			timeout,
			onClose: status === "success" ? () => setCopied(false) : undefined,
			positionerProps: { anchor, side: "top", align: "center" },
			data: { variant: "tooltip", tone, status, dismissible: false },
		});
	}

	const icon = (
		<span aria-hidden {...stylex.props(iconSwapTransition.slot)}>
			<span
				{...stylex.props(
					iconSwapTransition.icon,
					copied ? iconSwapTransition.hidden : iconSwapTransition.visible,
				)}
			>
				<IconCopy size="1em" aria-hidden />
			</span>
			<span
				{...stylex.props(
					iconSwapTransition.icon,
					iconSwapTransition.to,
					copied ? iconSwapTransition.visible : iconSwapTransition.hidden,
				)}
			>
				<IconCheck />
			</span>
		</span>
	);

	if (children != null) {
		return (
			<Button aria-label={ariaLabel} endSlot={icon} shape={shape} onClick={handleClick} {...props}>
				{children}
			</Button>
		);
	}

	return (
		<IconButton
			icon={icon}
			label={ariaLabel ?? tooltip}
			onClick={handleClick}
			shape={shape === "circle" ? "circle" : "square"}
			{...props}
		/>
	);
}
