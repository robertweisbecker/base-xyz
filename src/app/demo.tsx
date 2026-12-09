import type { ComponentProps, ReactNode } from "react";
import { WorkflowProgress } from "@/blocks";
import { Label, Stack } from "@/components";

/** A checkbox or radio row whose label wraps its control. */
export function ItemLabel({ children, control }: { children: ReactNode; control: ReactNode }) {
	return (
		<Stack render={<Label variant="item" />} orientation="horizontal" align="start" gap={2}>
			{control}
			{children}
		</Stack>
	);
}

type WorkflowStep = {
	description: string;
	status: ComponentProps<typeof WorkflowProgress.Item>["status"];
	title: string;
};

export function WorkflowSteps({
	steps,
	...props
}: ComponentProps<typeof WorkflowProgress.Root> & { steps: readonly WorkflowStep[] }) {
	return (
		<WorkflowProgress.Root {...props}>
			{steps.map(({ description, status, title }) => (
				<WorkflowProgress.Item key={title} status={status}>
					<WorkflowProgress.Marker />
					<WorkflowProgress.Content>
						<WorkflowProgress.Header>
							<WorkflowProgress.Title>{title}</WorkflowProgress.Title>
							<WorkflowProgress.Description>{description}</WorkflowProgress.Description>
							<WorkflowProgress.Metadata>
								<WorkflowProgress.Status />
							</WorkflowProgress.Metadata>
						</WorkflowProgress.Header>
					</WorkflowProgress.Content>
				</WorkflowProgress.Item>
			))}
		</WorkflowProgress.Root>
	);
}
