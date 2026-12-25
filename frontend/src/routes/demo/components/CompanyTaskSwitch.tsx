import { CompanyTaskOptions } from "@/routes/demo/constants";
import { type CompanyTask } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the switch needs: the current task and whom to tell when the visitor chooses one. */
interface CompanyTaskSwitchProps {
  task: CompanyTask;
  onTaskChange: (task: CompanyTask) => void;
}

/** A named group with one button per task of the route company page, registering a company or choosing an existing one, with the current one pressed. */
export default class CompanyTaskSwitch extends LocalizedComponent<CompanyTaskSwitchProps> {
  /** Render the buttons in order, with the same width, on a pale track. */
  render() {
    const { task: current, onTaskChange } = this.props;
    const { demoTaskSwitchName, demoTasks } = this.copy;
    return (
      <div
        role="group"
        aria-label={demoTaskSwitchName}
        className="mt-6 grid grid-cols-2 rounded-[15px] bg-persian-blue-100 p-1"
      >
        {CompanyTaskOptions.IN_ORDER.map((task) => (
          <button
            key={task}
            type="button"
            aria-pressed={task === current}
            onClick={() => onTaskChange(task)}
            className="min-h-11.5 cursor-pointer rounded-[11px] px-3 font-display text-[15px] font-semibold text-persian-blue-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-persian-blue-400 aria-pressed:bg-persian-blue-600 aria-pressed:text-white"
          >
            {demoTasks[task]}
          </button>
        ))}
      </div>
    );
  }
}
