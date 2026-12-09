import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@/components/icons";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Rating, type RatingProps } from "./rating";

const iconOptions = {
	None: null,
	Star: <Icon.Star width={24} height={24} />,
	"Star filled": <Icon.StarFilled width={24} height={24} />,
	Circle: <Icon.Circle width={24} height={24} />,
	Square: <Icon.Square width={24} height={24} />,
};

type RatingStoryArgs = Pick<
	RatingProps,
	"count" | "defaultValue" | "disabled" | "readOnly" | "icon" | "pressedIcon"
>;

const meta = {
	title: "Experimental/Rating",
	args: {
		count: 5,
		defaultValue: 3,
		disabled: false,
		readOnly: false,
		icon: iconOptions.Star,
		pressedIcon: iconOptions["Star filled"],
	},
	argTypes: {
		count: { control: { type: "number", min: 2, max: 10, step: 1 } },
		defaultValue: { control: { type: "number", min: 1, step: 1 } },
		icon: { control: "select", options: Object.keys(iconOptions), mapping: iconOptions },
		pressedIcon: { control: "select", options: Object.keys(iconOptions), mapping: iconOptions },
	},
} satisfies Meta<RatingStoryArgs>;

export default meta;
type Story = StoryObj<RatingStoryArgs>;

export const Playground: Story = {
	render: (args) => (
		<Rating key={`${args.count}-${args.defaultValue}`} label="Product rating" {...args} />
	),
};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="No initial value">
				<Rating label="Unrated product" />
			</Specimen>
			<Specimen label="Selected value">
				<Rating label="Product rating" defaultValue={4} />
			</Specimen>
			<Specimen label="Custom count and icons">
				<Rating
					label="Custom rating"
					count={7}
					defaultValue={5}
					icon={<Icon.Dot width={24} height={24} />}
					pressedIcon={<Icon.Circle width={24} height={24} />}
				/>
			</Specimen>
			<Specimen label="Read-only">
				<Rating label="Read-only product rating" defaultValue={3} readOnly />
			</Specimen>
			<Specimen label="Disabled">
				<Rating label="Disabled product rating" defaultValue={3} disabled />
			</Specimen>
			<Specimen label="Count bounded to 10">
				<Rating label="Bounded rating" count={50} defaultValue={5} />
			</Specimen>
			<Specimen label="Cancelled changes keep the value">
				<Rating
					label="Cancellation rating"
					defaultValue={2}
					onValueChange={(_, eventDetails) => eventDetails.cancel()}
				/>
			</Specimen>
		</Specimens>
	),
};
