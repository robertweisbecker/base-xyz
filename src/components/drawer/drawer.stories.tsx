import type { Meta, StoryObj } from "@storybook/react-vite";
import x from "@stylexjs/atoms";
import { useState, type ReactNode } from "react";
import { AlertDialog } from "@/components/alert-dialog/alert-dialog";
import { Button } from "@/components/button/button";
import { Field } from "@/components/field/field";
import { Label } from "@/components/label/label";
import { Stack } from "@/components/layout/layout";
import { createDrawerHandle } from "@/components/popup-handles";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { Textarea } from "@/components/textarea/textarea";
import { Drawer } from "./drawer";

type StoryArgs = {
	defaultOpen: boolean;
	disablePointerDismissal: boolean;
	modal: boolean | "trap-focus";
};

const meta = {
	title: "Components/Drawer",
	args: { defaultOpen: true, disablePointerDismissal: false, modal: true },
	argTypes: { modal: { control: "select", options: [true, false, "trap-focus"] } },
	parameters: { docs: { story: { height: "640px", inline: false } } },
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

/** The standard drawer anatomy; `children` fills the body. */
function DrawerSurface({ title, children }: { title: string; children: ReactNode }) {
	return (
		<Drawer.Portal>
			<Drawer.Backdrop />
			<Drawer.Viewport>
				<Drawer.Popup>
					<Drawer.Handle />
					<Drawer.Content>
						<Drawer.Header>
							<Drawer.Title>{title}</Drawer.Title>
							<Drawer.Description>
								Swipe down or use the close button to dismiss.
							</Drawer.Description>
						</Drawer.Header>
						<Drawer.Body>{children}</Drawer.Body>
						<Drawer.Footer>
							<Drawer.Close render={<Button variant="secondary" />}>Close</Drawer.Close>
						</Drawer.Footer>
					</Drawer.Content>
				</Drawer.Popup>
			</Drawer.Viewport>
		</Drawer.Portal>
	);
}

export const Playground: Story = {
	render: (args) => (
		<Drawer.Root key={JSON.stringify(args)} {...args}>
			<Drawer.Trigger render={<Button />}>Open drawer</Drawer.Trigger>
			<DrawerSurface title="Project settings">
				Drawer content can hold forms, navigation, or focused workflows.
			</DrawerSurface>
		</Drawer.Root>
	),
};

export const SnapPoints: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Drawer.Root snapPoints={["31rem", 1]}>
			<Drawer.Trigger render={<Button />}>Open snap-point drawer</Drawer.Trigger>
			<Drawer.Portal>
				<Drawer.Backdrop />
				<Drawer.Viewport>
					<Drawer.Popup layout="snap-points">
						<Drawer.Handle />
						<Drawer.Header>
							<Drawer.Title>Project activity</Drawer.Title>
							<Drawer.Description>
								Drag between the compact and full-height snap points.
							</Drawer.Description>
						</Drawer.Header>
						<Drawer.Content scrollable role="region" aria-label="Project activity list">
							<Drawer.Body>
								<Stack gap={3}>
									{Array.from({ length: 16 }, (_, index) => (
										<Text key={index}>Activity {index + 1}: project details were updated.</Text>
									))}
								</Stack>
							</Drawer.Body>
						</Drawer.Content>
						<Drawer.Footer>
							<Drawer.Close render={<Button variant="secondary" />}>Close</Drawer.Close>
						</Drawer.Footer>
					</Drawer.Popup>
				</Drawer.Viewport>
			</Drawer.Portal>
		</Drawer.Root>
	),
};

type Payload = { title: string; body: string };
const detachedDrawer = createDrawerHandle<Payload>();
const destinations = [
	{ label: "Activity", title: "Recent activity", body: "Three components were updated today." },
	{ label: "Members", title: "Workspace members", body: "Alex, Sam, and Taylor can edit." },
	{ label: "Billing", title: "Billing details", body: "You are on the Studio plan." },
];

export const DetachedTriggers: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Several triggers share one non-modal drawer and supply its payload">
				<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
					{destinations.map(({ label, ...payload }) => (
						<Drawer.Trigger
							key={label}
							handle={detachedDrawer}
							payload={payload}
							render={<Button variant="secondary" />}
						>
							{label}
						</Drawer.Trigger>
					))}
				</Stack>
				<Drawer.Root handle={detachedDrawer} modal={false} disablePointerDismissal>
					{({ payload }) =>
						payload ? (
							<Drawer.Portal>
								<Drawer.Viewport xstyle={x.pointerEvents.none}>
									<Drawer.Popup>
										<Drawer.Handle />
										<Drawer.Content key={payload.title}>
											<Drawer.Header>
												<Drawer.Title>{payload.title}</Drawer.Title>
											</Drawer.Header>
											<Drawer.Body>{payload.body}</Drawer.Body>
											<Drawer.Footer>
												<Drawer.Close render={<Button variant="secondary" />}>Done</Drawer.Close>
											</Drawer.Footer>
										</Drawer.Content>
									</Drawer.Popup>
								</Drawer.Viewport>
							</Drawer.Portal>
						) : null
					}
				</Drawer.Root>
			</Specimen>
		</Specimens>
	),
};

export const Nested: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Drawer.Root>
			<Drawer.Trigger render={<Button />}>Open project drawer</Drawer.Trigger>
			<DrawerSurface title="Project settings">
				<Drawer.Root>
					<Drawer.Trigger render={<Button variant="secondary" />}>
						Open permissions drawer
					</Drawer.Trigger>
					<DrawerSurface title="Permissions">
						<Drawer.Root>
							<Drawer.Trigger render={<Button variant="secondary" />}>
								Review inherited access
							</Drawer.Trigger>
							<DrawerSurface title="Inherited access">
								The three-layer stack exposes the scale, height, and content fade transitions.
							</DrawerSurface>
						</Drawer.Root>
					</DrawerSurface>
				</Drawer.Root>
			</DrawerSurface>
		</Drawer.Root>
	),
};

export const CloseToConfirm: Story = {
	parameters: { controls: { disable: true } },
	render: function Render() {
		const [open, setOpen] = useState(false);
		const [confirming, setConfirming] = useState(false);
		const [draft, setDraft] = useState("");
		const close = () => {
			setConfirming(false);
			setDraft("");
			setOpen(false);
		};

		return (
			<Drawer.Root
				open={open}
				onOpenChange={(nextOpen, eventDetails) => {
					if (nextOpen) {
						setOpen(true);
					} else if (draft) {
						eventDetails.cancel();
						setConfirming(true);
					} else {
						close();
					}
				}}
			>
				<Drawer.Trigger render={<Button />}>Compose update</Drawer.Trigger>
				<Drawer.Portal>
					<Drawer.Backdrop />
					<Drawer.Viewport>
						<Drawer.Popup data-close-confirmation-open={confirming || undefined}>
							<Drawer.Handle />
							<Drawer.Content>
								<Drawer.Header>
									<Drawer.Title>New project update</Drawer.Title>
									<Drawer.Description>
										Type something, then swipe down or press Cancel.
									</Drawer.Description>
								</Drawer.Header>
								<form
									onSubmit={(event) => {
										event.preventDefault();
										close();
									}}
								>
									<Drawer.Body>
										<Field.Root>
											<Label>Update</Label>
											<Textarea
												value={draft}
												onChange={(event) => setDraft(event.target.value)}
												placeholder="What changed?"
												rows={5}
											/>
										</Field.Root>
									</Drawer.Body>
									<Drawer.Footer>
										<Drawer.Close render={<Button variant="secondary" />}>Cancel</Drawer.Close>
										<Button type="submit">Publish update</Button>
									</Drawer.Footer>
								</form>
							</Drawer.Content>
						</Drawer.Popup>
					</Drawer.Viewport>
				</Drawer.Portal>
				<AlertDialog.Root open={confirming} onOpenChange={setConfirming}>
					<AlertDialog.Popup>
						<AlertDialog.Header>
							<AlertDialog.Title>Discard this update?</AlertDialog.Title>
							<AlertDialog.Description>Your unsaved changes will be lost.</AlertDialog.Description>
						</AlertDialog.Header>
						<AlertDialog.Footer>
							<AlertDialog.Close render={<Button variant="secondary" />}>
								Keep editing
							</AlertDialog.Close>
							<Button variant="error" onClick={close}>
								Discard update
							</Button>
						</AlertDialog.Footer>
					</AlertDialog.Popup>
				</AlertDialog.Root>
			</Drawer.Root>
		);
	},
};
