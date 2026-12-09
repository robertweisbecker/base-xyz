import type { Meta, StoryObj } from "@storybook/react-vite";
import x from "@stylexjs/atoms";
import { useState } from "react";
import { AlertDialog } from "@/components/alert-dialog/alert-dialog";
import { Button } from "@/components/button/button";
import { Field } from "@/components/field/field";
import { Label } from "@/components/label/label";
import { Stack } from "@/components/layout/layout";
import { ScrollArea } from "@/components/scroll-area/scroll-area";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { Textarea } from "@/components/textarea/textarea";
import { Dialog, type DialogScrollBehavior } from "./dialog";

type StoryArgs = {
	defaultOpen: boolean;
	disablePointerDismissal: boolean;
	modal: boolean | "trap-focus";
	_scrollBehavior: DialogScrollBehavior;
	_showBackdrop: boolean;
	_showClose: boolean;
};

const meta = {
	title: "Components/Dialog",
	args: {
		defaultOpen: true,
		disablePointerDismissal: false,
		modal: true,
		_scrollBehavior: "popup",
		_showBackdrop: true,
		_showClose: true,
	},
	argTypes: {
		modal: { control: "select", options: [true, false, "trap-focus"] },
		_scrollBehavior: { control: "inline-radio", options: ["popup", "inside", "outside"] },
	},
	parameters: { docs: { story: { height: "640px", inline: false } } },
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

export const Playground: Story = {
	render: ({ _scrollBehavior, _showBackdrop, _showClose, ...rootArgs }) => (
		<Dialog.Root key={JSON.stringify(rootArgs)} {...rootArgs}>
			<Dialog.Trigger render={<Button />}>Edit profile</Dialog.Trigger>
			<Dialog.Popup
				backdropProps={_showBackdrop ? {} : false}
				scrollBehavior={_scrollBehavior}
				showClose={_showClose}
			>
				<Dialog.Header>
					<Dialog.Title>Edit profile</Dialog.Title>
					<Dialog.Description>
						Make changes to how your name appears to teammates.
					</Dialog.Description>
				</Dialog.Header>
				<Dialog.Body>Your profile settings would live here.</Dialog.Body>
				<Dialog.Footer>
					<Dialog.Close render={<Button variant="neutral" />}>Cancel</Dialog.Close>
					<Dialog.Close render={<Button />}>Save changes</Dialog.Close>
				</Dialog.Footer>
			</Dialog.Popup>
		</Dialog.Root>
	),
};

const guidelines = Array.from({ length: 10 }, (_, index) => (
	<Text key={index} color="muted">
		Guideline {index + 1}: dialogs suit focused tasks that temporarily interrupt the page. Keep
		titles specific, contain focus, offer a visible close action, and let content wrap.
	</Text>
));

export const ScrollBehavior: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Inside: the popup stays fixed while its ScrollArea scrolls">
				<Dialog.Root>
					<Dialog.Trigger render={<Button />}>Open inside-scroll dialog</Dialog.Trigger>
					<Dialog.Popup scrollBehavior="inside" xstyle={x.height("min(620px, 90dvh)")}>
						<Dialog.Header>
							<Dialog.Title>Dialog guidelines</Dialog.Title>
						</Dialog.Header>
						<ScrollArea label="Dialog guidelines" size="content" xstyle={x.minHeight._0}>
							<Dialog.Body>
								<Stack gap={3}>{guidelines}</Stack>
							</Dialog.Body>
						</ScrollArea>
						<Dialog.Footer>
							<Dialog.Close render={<Button variant="neutral" />}>Close</Dialog.Close>
						</Dialog.Footer>
					</Dialog.Popup>
				</Dialog.Root>
			</Specimen>
			<Specimen label="Outside: the viewport scrolls when the popup exceeds the screen">
				<Dialog.Root>
					<Dialog.Trigger render={<Button />}>Open outside-scroll dialog</Dialog.Trigger>
					<Dialog.Popup scrollBehavior="outside">
						<Dialog.Header>
							<Dialog.Title>Dialog guidelines</Dialog.Title>
						</Dialog.Header>
						<Dialog.Body>
							<Stack gap={3}>{guidelines}</Stack>
						</Dialog.Body>
						<Dialog.Footer>
							<Dialog.Close render={<Button variant="neutral" />}>Close</Dialog.Close>
						</Dialog.Footer>
					</Dialog.Popup>
				</Dialog.Root>
			</Specimen>
		</Specimens>
	),
};

export const NonModal: Story = {
	parameters: { controls: { disable: true } },
	render: function Render() {
		const [count, setCount] = useState(0);
		return (
			<Specimens>
				<Specimen label="The page stays interactive while a non-modal dialog is open">
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						<Button variant="neutral" onClick={() => setCount((value) => value + 1)}>
							Outside action · {count}
						</Button>
						<Dialog.Root defaultOpen modal={false} disablePointerDismissal>
							<Dialog.Trigger render={<Button />}>Open inspector</Dialog.Trigger>
							<Dialog.Popup
								backdropProps={false}
								viewportProps={{ xstyle: x.pointerEvents.none }}
								xstyle={x.pointerEvents.auto}
							>
								<Dialog.Header>
									<Dialog.Title>Selection inspector</Dialog.Title>
									<Dialog.Description>
										A non-modal dialog for supporting controls.
									</Dialog.Description>
								</Dialog.Header>
								<Dialog.Footer>
									<Dialog.Close render={<Button variant="neutral" />}>Close inspector</Dialog.Close>
								</Dialog.Footer>
							</Dialog.Popup>
						</Dialog.Root>
					</Stack>
				</Specimen>
			</Specimens>
		);
	},
};

export const Nested: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Dialog.Root defaultOpen>
			<Dialog.Trigger render={<Button />}>Open project</Dialog.Trigger>
			<Dialog.Popup>
				<Dialog.Header>
					<Dialog.Title>Project settings</Dialog.Title>
					<Dialog.Description>
						The parent scales and dims when its nested dialog opens.
					</Dialog.Description>
				</Dialog.Header>
				<Dialog.Body>
					<Dialog.Root>
						<Dialog.Trigger render={<Button variant="secondary" />}>Manage access</Dialog.Trigger>
						<Dialog.Popup>
							<Dialog.Header>
								<Dialog.Title>Manage access</Dialog.Title>
								<Dialog.Description>Invite collaborators to this project.</Dialog.Description>
							</Dialog.Header>
							<Dialog.Footer>
								<Dialog.Close render={<Button variant="neutral" />}>Done</Dialog.Close>
							</Dialog.Footer>
						</Dialog.Popup>
					</Dialog.Root>
				</Dialog.Body>
				<Dialog.Footer>
					<Dialog.Close render={<Button variant="neutral" />}>Close project</Dialog.Close>
				</Dialog.Footer>
			</Dialog.Popup>
		</Dialog.Root>
	),
};

export const CloseToConfirm: Story = {
	parameters: { controls: { disable: true } },
	render: function Render() {
		const [open, setOpen] = useState(true);
		const [confirming, setConfirming] = useState(false);
		const [draft, setDraft] = useState("");
		const close = () => {
			setConfirming(false);
			setDraft("");
			setOpen(false);
		};

		return (
			<Dialog.Root
				open={open}
				onOpenChange={(nextOpen) => {
					if (nextOpen) setOpen(true);
					else if (draft) setConfirming(true);
					else close();
				}}
			>
				<Dialog.Trigger render={<Button />}>Compose note</Dialog.Trigger>
				<Dialog.Popup>
					<Dialog.Header>
						<Dialog.Title>New note</Dialog.Title>
						<Dialog.Description>Type something, then try to close this dialog.</Dialog.Description>
					</Dialog.Header>
					<form
						onSubmit={(event) => {
							event.preventDefault();
							close();
						}}
					>
						<Dialog.Body>
							<Field.Root>
								<Label>Note</Label>
								<Textarea
									value={draft}
									onChange={(event) => setDraft(event.target.value)}
									placeholder="Capture a thought…"
									rows={5}
								/>
							</Field.Root>
						</Dialog.Body>
						<Dialog.Footer>
							<Dialog.Close render={<Button variant="neutral" />}>Cancel</Dialog.Close>
							<Button type="submit">Save note</Button>
						</Dialog.Footer>
					</form>
				</Dialog.Popup>
				<AlertDialog.Root open={confirming} onOpenChange={setConfirming}>
					<AlertDialog.Popup>
						<AlertDialog.Header>
							<AlertDialog.Title>Discard this note?</AlertDialog.Title>
							<AlertDialog.Description>Your unsaved changes will be lost.</AlertDialog.Description>
						</AlertDialog.Header>
						<AlertDialog.Footer>
							<AlertDialog.Close render={<Button variant="neutral" />}>
								Keep editing
							</AlertDialog.Close>
							<Button variant="error" onClick={close}>
								Discard note
							</Button>
						</AlertDialog.Footer>
					</AlertDialog.Popup>
				</AlertDialog.Root>
			</Dialog.Root>
		);
	},
};
