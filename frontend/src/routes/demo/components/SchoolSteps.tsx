import { SchoolStepOptions } from "@/routes/demo/constants";
import { type SchoolStep } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the indicator needs: the step the visitor is on. */
interface SchoolStepsProps {
  currentStep: SchoolStep;
}

/** The numbered steps to create a school, which show how far the visitor is. */
export default class SchoolSteps extends LocalizedComponent<SchoolStepsProps> {
  /** Render the steps in a row joined by a dotted line, with the number filled in up to the current step. The list already numbers the steps for assistive technology, so the drawn numbers are hidden from it. */
  render() {
    const { IN_ORDER } = SchoolStepOptions;
    const currentIndex = IN_ORDER.indexOf(this.props.currentStep);
    return (
      <ol className="mt-6 flex items-center gap-3.5">
        {IN_ORDER.map((step, index) => (
          <li
            key={step}
            aria-current={index === currentIndex ? "step" : undefined}
            className="flex items-center gap-2.5 font-display text-base font-semibold text-brand-950 not-first:flex-1"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className="mr-1 flex-1 border-t-3 border-brand-300 [border-top-style:dotted]"
              />
            )}
            <span
              aria-hidden="true"
              className={`flex size-8.5 items-center justify-center rounded-full ${index <= currentIndex ? "bg-brand-600 text-white" : "bg-brand-100 text-brand-950"}`}
            >
              {index + 1}
            </span>
            {this.copy.schoolSteps[step]}
          </li>
        ))}
      </ol>
    );
  }
}
