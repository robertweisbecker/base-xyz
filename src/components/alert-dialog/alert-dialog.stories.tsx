import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/button/button";
import { AlertDialog } from "./alert-dialog";

type StoryArgs = { defaultOpen: boolean; _triggerDisabled: boolean; _detailed: boolean };

const meta = {
	title: "Components/Alert dialog",
	args: { defaultOpen: true, _triggerDisabled: false, _detailed: false },
	parameters: { docs: { story: { height: "420px", inline: false } } },
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

export const Playground: Story = {
	render: ({ defaultOpen, _triggerDisabled, _detailed }) => (
		<AlertDialog.Root key={`${defaultOpen}-${_triggerDisabled}`} defaultOpen={defaultOpen}>
			<AlertDialog.Trigger disabled={_triggerDisabled} render={<Button variant="error" />}>
				Discard draft
			</AlertDialog.Trigger>
			<AlertDialog.Popup>
				<AlertDialog.Header>
					<AlertDialog.Title>Discard this draft?</AlertDialog.Title>
					<AlertDialog.Description>
						{_detailed
							? "Your unsaved changes, attachments, and comment history will be permanently removed. Published versions remain available."
							: "Your unsaved changes will be permanently lost."}
					</AlertDialog.Description>
				</AlertDialog.Header>
				<AlertDialog.Footer>
					<AlertDialog.Close render={<Button variant="neutral" />}>Keep editing</AlertDialog.Close>
					<AlertDialog.Close render={<Button variant="error" />}>Discard draft</AlertDialog.Close>
				</AlertDialog.Footer>
			</AlertDialog.Popup>
		</AlertDialog.Root>
	),
};
