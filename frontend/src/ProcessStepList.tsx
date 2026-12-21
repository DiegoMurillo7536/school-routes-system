import { Component, type ContextType } from "react";
import { CopyContext } from "./CopyContext";
import { ProcessStepHighlightClasses } from "./constants";
import { ProcessIslands } from "./ProcessIslands";

/** Ordered list of the five process steps, each an island illustration above a card with its label and sentence, joined by a treasure-map route. */
export default class ProcessStepList extends Component {
  static contextType = CopyContext;
  declare context: ContextType<typeof CopyContext>;

  /** Render the dashed route behind the islands; it only shows when the five steps share one row. */
  private renderRoute() {
    return (
      <svg
        viewBox="0 0 1000 150"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute top-0 left-0 hidden h-[150px] w-full min-[1001px]:block"
      >
        <path
          d="M100 100 C150 150 250 50 300 100 C350 150 450 50 500 100 C550 150 650 50 700 100 C750 150 850 50 900 100"
          fill="none"
          className="stroke-map-route"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="10 10"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  /** Tell whether the step at this index is the last one, the destination of the route. */
  private isDestination(index: number) {
    return index === this.context.processSteps.length - 1;
  }

  /** Render the route and one list item per step: its island, then its card; the last step is highlighted as the destination. */
  render() {
    return (
      <div className="relative mt-12">
        {this.renderRoute()}
        <ol
          role="list"
          className="relative grid grid-cols-1 gap-5 min-[761px]:grid-cols-3 min-[1001px]:grid-cols-5"
        >
          {this.context.processSteps.map((step, index) => {
            const Illustration = ProcessIslands.IN_ORDER[index];
            const isDestination = this.isDestination(index);
            return (
              <li
                key={step.label}
                className="flex flex-col items-center"
                data-highlight={isDestination ? "destination" : undefined}
              >
                <Illustration label={step.illustration} number={index + 1} />
                <div
                  className={`mt-3 w-full rounded-2xl bg-white p-[18px] ${isDestination ? ProcessStepHighlightClasses.DESTINATION_CARD : ProcessStepHighlightClasses.REGULAR_CARD}`}
                >
                  <p
                    className={`mb-1.5 text-xs font-semibold tracking-[0.08em] uppercase ${isDestination ? ProcessStepHighlightClasses.DESTINATION_LABEL : ProcessStepHighlightClasses.REGULAR_LABEL}`}
                  >
                    {step.label}
                  </p>
                  <h3 className="text-base leading-[1.45] font-semibold text-persian-blue-950">
                    {step.text}
                  </h3>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }
}
