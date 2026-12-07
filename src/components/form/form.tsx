import { Form as BaseForm } from "@base-ui/react/form";
import { rootProps, type RootStyleProps } from "@/styles/props/base";

export type {
	FormActions,
	FormSubmitEventDetails,
	FormSubmitEventReason,
	FormValidationMode,
} from "@base-ui/react/form";

export type FormProps<Values extends BaseForm.Values = BaseForm.Values> = Omit<
	BaseForm.Props<Values>,
	keyof RootStyleProps
> &
	RootStyleProps;

/** Native form and validation owner. Choose layout explicitly with children or xstyle. */
export function Form<Values extends BaseForm.Values = BaseForm.Values>(props: FormProps<Values>) {
	return <BaseForm<Values> {...rootProps(props)} />;
}
