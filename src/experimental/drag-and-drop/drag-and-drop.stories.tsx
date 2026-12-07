import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ComponentType } from "react";
import { BoardDemo, FeedbackDemo, MenuDemo, TransferDemo, type DemoProps } from "./dnd-kit-demos";

const meta = {
	title: "Experimental/Drag and drop",
	parameters: { controls: { disable: true }, layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Reset remounts the demo so every piece of drag state returns to its initial value. */
function Resettable({ demo: Demo }: { demo: ComponentType<DemoProps> }) {
	const [key, setKey] = useState(0);
	return <Demo key={key} onReset={() => setKey((current) => current + 1)} />;
}

export const BasicTransfer: Story = { render: () => <Resettable demo={TransferDemo} /> };
export const SortableBoard: Story = { render: () => <Resettable demo={BoardDemo} /> };
export const SensorsAndOverlay: Story = { render: () => <Resettable demo={FeedbackDemo} /> };
export const BaseUiMenuItems: Story = { render: () => <Resettable demo={MenuDemo} /> };
