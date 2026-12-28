import { type ReactNode, type SubmitEventHandler } from "react";
import DemoTextField from "@/routes/demo/components/DemoTextField";
import FailureAlert from "@/routes/demo/components/FailureAlert";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import { BusFieldLimits, BusStepOptions } from "@/routes/demo/constants";
import {
  type BusFieldErrors,
  type BusFieldValues,
} from "@/routes/demo/utils/BusFieldRules";
import { RequiredTextRules } from "@/routes/demo/utils/RequiredTextRules";
import { type BusFieldName, type BusStep } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the form needs: its step, what each text field holds, why each rejected field was rejected, the text of the button that finishes it, whom to tell on every change of a field, what to do when the visitor finishes the step, when they leave the bus for later and, optionally, when they go back, what to show below the text fields and what to say if finishing the step failed. Without the way back, the form has no button for it. */
interface BusStepFormProps {
  step: BusStep;
  values: BusFieldValues;
  fieldErrors: BusFieldErrors;
  finishLabel: string;
  onFieldChange: (name: BusFieldName, value: string) => void;
  onFinish: SubmitEventHandler<HTMLFormElement>;
  onLater: () => void;
  onBack?: () => void;
  children?: ReactNode;
  failureMessage?: string;
}

/** The form of one step to register a bus, with the text fields of that step. */
export default class BusStepForm extends LocalizedComponent<BusStepFormProps> {
  /** Return the text of a field's error in the language of the page, or undefined if the field has none. */
  private errorText(name: BusFieldName) {
    const reason = this.props.fieldErrors[name];
    if (reason === "taken") {
      const takenTexts: Partial<Record<BusFieldName, string>> =
        this.copy.busFieldsTaken;
      return takenTexts[name];
    }
    return (
      reason &&
      RequiredTextRules.errorText(
        reason,
        BusFieldLimits.MAX_CHARACTERS[name],
        this.copy,
      )
    );
  }

  /** Render the fields in a tinted box, in two columns on wide screens, where the first one takes a whole row if they are odd, and the alert that the step failed and the buttons below it. On phones, the buttons that do not fit in the row go to the next one and each row is filled. The alert shares a box with the buttons so that it takes no space while it is empty. */
  render() {
    const {
      step,
      values,
      finishLabel,
      onFieldChange,
      onFinish,
      onLater,
      onBack,
      children,
      failureMessage,
    } = this.props;
    return (
      <form onSubmit={onFinish} className="mt-6 flex flex-col gap-6">
        <div className="flex flex-col gap-4.5 rounded-card bg-brand-50 p-4 sm:p-6">
          <div className="grid gap-4.5 sm:grid-cols-2 sm:gap-4 sm:[&>:first-child:nth-last-child(odd)]:col-span-2">
            {BusStepOptions.FIELDS[step].map((name) => (
              <DemoTextField
                key={name}
                name={name}
                copy={this.copy.busFields[name]}
                value={values[name] ?? ""}
                error={this.errorText(name)}
                onValueChange={(value) => onFieldChange(name, value)}
              />
            ))}
          </div>
          {children}
        </div>
        <div>
          <FailureAlert message={failureMessage} />
          <div className="flex flex-wrap gap-3 sm:w-fit">
            {onBack && (
              <SecondaryButton type="button" onClick={onBack}>
                {this.copy.busBack}
              </SecondaryButton>
            )}
            <div className="grow">
              <PrimaryButton type="submit">{finishLabel}</PrimaryButton>
            </div>
            <div className="flex grow *:grow">
              <SecondaryButton type="button" onClick={onLater}>
                {this.copy.busLater}
              </SecondaryButton>
            </div>
          </div>
        </div>
      </form>
    );
  }
}
