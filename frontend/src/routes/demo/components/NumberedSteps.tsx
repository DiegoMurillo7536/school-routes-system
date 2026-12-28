import { Component } from "react";

/** What the indicator needs: the steps in order, the name of each one and the step the visitor is on. */
interface NumberedStepsProps<Step extends string> {
  steps: readonly Step[];
  names: Readonly<Record<Step, string>>;
  currentStep: Step;
}

/** The numbered steps of a task, which show how far the visitor is. */
export default class NumberedSteps<Step extends string> extends Component<
  NumberedStepsProps<Step>
> {
  /** Render the steps in a row joined by dotted lines, tighter on phones so that three of them fit, with the number filled in up to the current step. The list already numbers the steps for assistive technology, so the drawn numbers are hidden from it. */
  render() {
    const { steps, names, currentStep } = this.props;
    const currentIndex = steps.indexOf(currentStep);
    return (
      <ol className="mt-6 flex items-center gap-2 sm:gap-3.5">
        {steps.map((step, index) => (
          <li
            key={step}
            aria-current={step === currentStep ? "step" : undefined}
            className="flex items-center gap-1.5 font-display text-sm font-semibold text-brand-950 not-first:flex-1 sm:gap-2.5 sm:text-base"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className="flex-1 border-t-3 border-dotted border-brand-300 sm:mr-1"
              />
            )}
            <span
              aria-hidden="true"
              className={`flex size-7 shrink-0 items-center justify-center rounded-full sm:size-8.5 ${index <= currentIndex ? "bg-brand-600 text-white" : "bg-brand-100 text-brand-950"}`}
            >
              {index + 1}
            </span>
            {names[step]}
          </li>
        ))}
      </ol>
    );
  }
}
