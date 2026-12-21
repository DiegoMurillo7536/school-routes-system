import LocalizedComponent from "./LocalizedComponent";
import { ProcessIslands } from "./ProcessIslands";
import ProcessRoute from "./ProcessRoute";

/** The five process islands in one row joined by the dashed route, as the process section draws them, without the step cards. */
export default class ProcessRouteIllustration extends LocalizedComponent {
  /** Render the route behind one list item per island, each named after its step's illustration, inside a box that scrolls sideways on narrow screens so the row keeps a watchable width. */
  render() {
    return (
      <div className="overflow-x-auto">
        <div className="relative min-w-[720px]">
          <ProcessRoute className="process-route absolute inset-0 h-full w-full" />
          <ol role="list" className="relative grid grid-cols-5 gap-5">
            {this.copy.processSteps.map((step, index) => {
              const Illustration = ProcessIslands.IN_ORDER[index];
              return (
                <li key={index} className="flex justify-center">
                  <Illustration label={step.illustration} number={index + 1} />
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    );
  }
}
