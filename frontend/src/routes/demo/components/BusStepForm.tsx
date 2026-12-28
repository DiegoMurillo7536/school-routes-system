import { type ReactNode, type SubmitEventHandler } from "react";
import DemoTextField from "@/routes/demo/components/DemoTextField";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import { BusStepOptions } from "@/routes/demo/constants";
import { type BusFieldName, type BusStep } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the form needs: its step, the text of the button that finishes it, whom to tell on every change of a field, what to do when the visitor finishes the step and, optionally, when they go back, and what to show below the text fields. Without the way back, the form has no button for it. */
interface BusStepFormProps {
  step: BusStep;
  finishLabel: string;
  onFieldChange: (name: BusFieldName, value: string) => void;
  onFinish: SubmitEventHandler<HTMLFormElement>;
  onBack?: () => void;
  children?: ReactNode;
}

/** The form of one step to register a bus, with the text fields of that step. */
export default class BusStepForm extends LocalizedComponent<BusStepFormProps> {
  /** Render the fields in a tinted box, in two columns on wide screens, where the first one takes a whole row if they are odd, and the buttons below it. */
  render() {
    const { step, finishLabel, onFieldChange, onFinish, onBack, children } =
      this.props;
    return (
      <form onSubmit={onFinish} className="mt-6 flex flex-col gap-6">
        <div className="flex flex-col gap-4.5 rounded-card bg-brand-50 p-4 sm:p-6">
          <div className="grid gap-4.5 sm:grid-cols-2 sm:gap-4 sm:[&>:first-child:nth-last-child(odd)]:col-span-2">
            {BusStepOptions.FIELDS[step].map((name) => (
              <DemoTextField
                key={name}
                name={name}
                copy={this.copy.busFields[name]}
                onValueChange={(value) => onFieldChange(name, value)}
              />
            ))}
          </div>
          {children}
        </div>
        <div className="flex gap-3 sm:w-fit">
          {onBack && (
            <SecondaryButton type="button" onClick={onBack}>
              {this.copy.busBack}
            </SecondaryButton>
          )}
          <PrimaryButton type="submit">{finishLabel}</PrimaryButton>
        </div>
      </form>
    );
  }
}
