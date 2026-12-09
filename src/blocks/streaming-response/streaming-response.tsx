import { IconAlert, IconBan, IconCircleCheck } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import {
	createContext,
	type ComponentProps,
	type ReactNode,
	useContext,
	useEffect,
	useEffectEvent,
	useRef,
	useState,
} from "react";
import { Toolbar as ToolbarPrimitive, Loader } from "@/components";
import { typescaleStyles, textStyles } from "@/components/text/text.stylex";
import { shimmerTextStyles } from "@/styles/recipes/shimmer-text.stylex";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";
import { typingTextStyles } from "./typing-text.stylex";

export type StreamingResponseStatus = "streaming" | "complete" | "stopped" | "error";

const statuses = {
	streaming: { label: "Generating", icon: <Loader aria-hidden /> },
	complete: { label: "Complete", icon: <IconCircleCheck aria-hidden size={14} /> },
	stopped: { label: "Stopped", icon: <IconBan aria-hidden size={14} /> },
	error: { label: "Response failed", icon: <IconAlert aria-hidden size={14} /> },
} satisfies Record<StreamingResponseStatus, { label: string; icon: ReactNode }>;

const chunkSize = 3;
const chunkIntervalMs = 92;

const StreamingResponseContext = createContext<{
	elapsedSeconds: number | undefined;
	status: StreamingResponseStatus;
} | null>(null);

function useStreamingResponse(part: string) {
	const context = useContext(StreamingResponseContext);
	if (!context) {
		throw new Error(`StreamingResponse.${part} must be used inside StreamingResponse.Root.`);
	}
	return context;
}

export function Root({
	elapsedSeconds,
	status = "complete",
	"aria-label": ariaLabel = "Assistant response",
	...props
}: ComponentProps<"article"> &
	BaseStyleProps & {
		/** Elapsed work time in seconds, shown after streaming completes. */
		elapsedSeconds?: number;
		status?: StreamingResponseStatus;
	}) {
	return (
		<StreamingResponseContext.Provider value={{ elapsedSeconds, status }}>
			<article aria-label={ariaLabel} {...rootProps(props, parts.root)} />
		</StreamingResponseContext.Provider>
	);
}

export function Status(props: ComponentProps<"div"> & BaseStyleProps) {
	const { elapsedSeconds, status } = useStreamingResponse("Status");
	const isStreaming = status === "streaming";
	const label =
		status === "complete" && elapsedSeconds != null
			? `Worked for ${formatElapsedTime(elapsedSeconds)}`
			: statuses[status].label;

	return (
		<div
			role="status"
			aria-live={isStreaming ? "polite" : "off"}
			{...rootProps(props, textStyles.supporting, parts.status, statusColor[status])}
		>
			{statuses[status].icon}
			<span {...stylex.props(isStreaming && shimmerTextStyles.effect)}>{label}</span>
		</div>
	);
}

export function Content({
	children,
	onStreamingComplete,
	streamKey,
	...props
}: ComponentProps<"div"> &
	BaseStyleProps & {
		/** Called after all text chunks have been revealed. */
		onStreamingComplete?: () => void;
		/** Changes to this value restart the chunk reveal while status is streaming. */
		streamKey?: number | string;
	}) {
	const isStreaming = useStreamingResponse("Content").status === "streaming";
	const text =
		typeof children === "string" || typeof children === "number" ? String(children) : null;

	return (
		<div aria-busy={isStreaming} {...rootProps(props, typescaleStyles["3"], parts.content)}>
			{isStreaming && text !== null ? (
				<StreamingText
					key={JSON.stringify([streamKey ?? null, text])}
					onStreamingComplete={onStreamingComplete}
					text={text}
				/>
			) : (
				children
			)}
		</div>
	);
}

export function Actions({
	"aria-label": ariaLabel = "Response actions",
	xstyle,
	variant = "unstyled",
	...props
}: ComponentProps<typeof ToolbarPrimitive.Root>) {
	return (
		<ToolbarPrimitive.Root
			aria-label={ariaLabel}
			xstyle={[parts.toolbar, xstyle]}
			variant={variant}
			{...props}
		/>
	);
}

/** Reveals `text` a few words at a time; keyed by Content so a new stream starts fresh. */
function StreamingText({
	onStreamingComplete,
	text,
}: {
	onStreamingComplete?: () => void;
	text: string;
}) {
	const words = text.match(/\S+\s*/g) ?? [text];
	const chunks = Array.from({ length: Math.ceil(words.length / chunkSize) }, (_, index) =>
		words.slice(index * chunkSize, (index + 1) * chunkSize).join(""),
	);
	const [visibleCount, setVisibleCount] = useState(1);
	const notifiedRef = useRef(false);
	const notifyComplete = useEffectEvent(() => onStreamingComplete?.());
	const revealing = visibleCount < chunks.length;

	useEffect(() => {
		if (revealing) {
			const timeout = window.setTimeout(
				() => setVisibleCount((count) => count + 1),
				chunkIntervalMs,
			);
			return () => window.clearTimeout(timeout);
		}
		if (!notifiedRef.current) {
			notifiedRef.current = true;
			notifyComplete();
		}
	}, [revealing, visibleCount]);

	return (
		<span {...stylex.props(typingTextStyles.chunks)}>
			{chunks.slice(0, visibleCount).map((chunk, index) => (
				<span key={`${chunk}-${index}`} {...stylex.props(typingTextStyles.chunk)}>
					{chunk}
				</span>
			))}
			{revealing ? <span aria-hidden {...stylex.props(typingTextStyles.caret)} /> : null}
		</span>
	);
}

function formatElapsedTime(totalSeconds: number) {
	const seconds = Math.max(0, Math.floor(totalSeconds));
	const minutes = Math.floor(seconds / 60);
	return minutes > 0 ? `${minutes}m ${seconds % 60}s` : `${seconds}s`;
}

const parts = stylex.create({
	root: {
		gap: tokens["--space-3"],
		color: tokens["--fg"],
		display: "flex",
		flexDirection: "column",
		maxWidth: "46rem",
		minWidth: 0,
		width: "100%",
	},
	status: {
		gap: tokens["--space-1"],
		alignItems: "center",
		display: "inline-flex",
		width: "fit-content",
	},
	content: {
		color: tokens["--fg"],
		lineHeight: tokens["--line-height-4"],
		whiteSpace: "pre-wrap",
	},
	toolbar: {
		padding: 0,
		alignSelf: "flex-start",
		backgroundColor: "transparent",
		boxShadow: "none",
	},
});

const statusColor = stylex.create({
	streaming: { color: tokens["--fg-muted"] },
	complete: { color: tokens["--bg-success-primary"] },
	stopped: { color: tokens["--fg-muted"] },
	error: { color: tokens["--fg-error"] },
});

export const StreamingResponse = {
	Root,
	Status,
	Content,
	Actions,
} as const;
