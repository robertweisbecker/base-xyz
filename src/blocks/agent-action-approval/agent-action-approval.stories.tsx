import { IconChatRoundEllipsis, IconGitPullRequest } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import {
	Badge,
	Code,
	Button,
	Checkbox,
	CodeBlock,
	Collapsible,
	Field,
	Label,
	Separator,
} from "@/components";
import { Stack } from "@/components/layout/layout";

import { AgentActionApproval } from "./agent-action-approval";
import { Specimen, Specimens } from "@/components/storybook/specimen";

const meta = {
	title: "Blocks/AI/Agent action approval",
	component: AgentActionApproval.Root,
	parameters: { controls: { disable: true } },
} satisfies Meta<typeof AgentActionApproval.Root>;

export default meta;
type Story = StoryObj;

function Details({ rows }: { rows: Record<string, ReactNode> }) {
	return (
		<AgentActionApproval.Details>
			{Object.entries(rows).map(([label, value]) => (
				<AgentActionApproval.Detail key={label}>
					<AgentActionApproval.DetailLabel>{label}</AgentActionApproval.DetailLabel>
					<AgentActionApproval.DetailValue>{value}</AgentActionApproval.DetailValue>
				</AgentActionApproval.Detail>
			))}
		</AgentActionApproval.Details>
	);
}

export const Examples: Story = {
	render: () => (
		<Specimens>
			<Specimen label="Message approval" fill>
				<AgentActionApproval.Root>
					<AgentActionApproval.Header>
						<AgentActionApproval.Title>Allow this action?</AgentActionApproval.Title>
						<AgentActionApproval.Description>
							Review what the agent will do before it continues.
						</AgentActionApproval.Description>
					</AgentActionApproval.Header>
					<AgentActionApproval.Content>
						<AgentActionApproval.Summary>
							<AgentActionApproval.Icon>
								<IconChatRoundEllipsis aria-hidden size={18} />
							</AgentActionApproval.Icon>
							<AgentActionApproval.SummaryContent>
								<AgentActionApproval.Action>Message #design-systems</AgentActionApproval.Action>
								<AgentActionApproval.ActionDescription>
									"The component audit is ready for review."
								</AgentActionApproval.ActionDescription>
							</AgentActionApproval.SummaryContent>
						</AgentActionApproval.Summary>

						<Details
							rows={{ Workspace: "Acme Design", Channel: "#design-systems", Identity: "You" }}
						/>
						<Collapsible.Root>
							<Collapsible.Trigger size="xs" variant="link">
								Details
								<Collapsible.Icon />
							</Collapsible.Trigger>
							<Collapsible.Panel>
								<Collapsible.Content>
									<CodeBlock>{`{
  "channel": "design-systems",
  "message": "The component audit is ready for review."
}`}</CodeBlock>
								</Collapsible.Content>
							</Collapsible.Panel>
						</Collapsible.Root>
					</AgentActionApproval.Content>
					<AgentActionApproval.Footer>
						<Field.Root>
							<Stack
								render={<Label variant="item" />}
								orientation="horizontal"
								align="start"
								gap={2}
							>
								<Checkbox name="remember-message-approval" size="sm" />
								<span>
									Auto-approve <strong>Send message</strong> actions
								</span>
							</Stack>
						</Field.Root>
						<AgentActionApproval.Actions>
							<Button variant="secondary">Cancel</Button>
							<Button>Allow</Button>
						</AgentActionApproval.Actions>
					</AgentActionApproval.Footer>
				</AgentActionApproval.Root>
			</Specimen>

			<Specimen label="Pull request approval" fill>
				<AgentActionApproval.Root size="sm" variant="elevated">
					<AgentActionApproval.Header>
						<AgentActionApproval.Title>Allow this action?</AgentActionApproval.Title>
						<AgentActionApproval.Description>
							Review what the agent will do before it continues.
						</AgentActionApproval.Description>
					</AgentActionApproval.Header>
					<AgentActionApproval.Content>
						<AgentActionApproval.Summary>
							<AgentActionApproval.Icon>
								<IconGitPullRequest aria-hidden size={18} />
							</AgentActionApproval.Icon>
							<AgentActionApproval.SummaryContent>
								<AgentActionApproval.Action>Open a pull request</AgentActionApproval.Action>
								<AgentActionApproval.ActionDescription>
									The agent will publish the current branch and create a draft pull request.
								</AgentActionApproval.ActionDescription>
							</AgentActionApproval.SummaryContent>
						</AgentActionApproval.Summary>
						<Separator />
						<Details
							rows={{
								Repository: <Code>acme/design-system</Code>,
								Branch: <Code>codex/add-progress-blocks</Code>,
								Visibility: (
									<Badge variant="subtle" size="sm">
										Draft
									</Badge>
								),
							}}
						/>
					</AgentActionApproval.Content>
					<AgentActionApproval.Footer>
						<AgentActionApproval.Actions>
							<Button size="sm" variant="secondary">
								Cancel
							</Button>
							<Button size="sm">Create draft</Button>
						</AgentActionApproval.Actions>
					</AgentActionApproval.Footer>
				</AgentActionApproval.Root>
			</Specimen>
		</Specimens>
	),
};
