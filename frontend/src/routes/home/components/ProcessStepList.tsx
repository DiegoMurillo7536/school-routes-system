import {
  HomeAnimationClasses,
  ProcessStepHighlightClasses,
} from "@/routes/home/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";
import { ProcessIslands } from "@/routes/home/components/ProcessIslands";
import PlayWhenVisible from "@/shared/animations/PlayWhenVisible";
import ProcessRoute from "@/routes/home/components/ProcessRoute";
import "@/routes/home/components/HomeAnimations.css";

/** Ordered list of the five process steps, each an island illustration above a card with its label and sentence, joined by a treasure-map route. */
export default class ProcessStepList extends LocalizedComponent {
  /** Tell whether the step at this index is the last one, the destination of the route. */
  private isDestination(index: number) {
    return index === this.copy.processSteps.length - 1;
  }

  /** Render the route and one list item per step: its island, then its card; the last step is highlighted as the destination. */
  render() {
    return (
      <PlayWhenVisible className={`${HomeAnimationClasses.PROCESS} relative mt-12`}>
        <ProcessRoute className="home-process-route absolute top-0 left-0 hidden h-[150px] w-full min-[1001px]:block" />
        <ol
          role="list"
          className="relative grid grid-cols-1 gap-5 min-[761px]:grid-cols-3 min-[1001px]:grid-cols-5"
        >
          {this.copy.processSteps.map((step, index) => {
            const Illustration = ProcessIslands.IN_ORDER[index];
            const isDestination = this.isDestination(index);
            return (
              <li
                key={index}
                className="flex flex-col items-center"
                data-highlight={isDestination ? "destination" : undefined}
              >
                <Illustration label={step.illustration} number={index + 1} />
                <div
                  className={`home-process-card mt-3 w-full rounded-2xl bg-white p-[18px] ${isDestination ? ProcessStepHighlightClasses.DESTINATION_CARD : ProcessStepHighlightClasses.REGULAR_CARD}`}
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
      </PlayWhenVisible>
    );
  }
}
