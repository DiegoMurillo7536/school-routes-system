import { Component } from "react";
import { SelectionTaskOptions } from "@/routes/demo/constants";
import { type SelectionTask } from "@/shared/constants";

/** What the switch needs: its name, the label of each task, the current task and whom to tell when the visitor chooses one. */
interface TaskSwitchProps {
  name: string;
  labels: Readonly<Record<SelectionTask, string>>;
  task: SelectionTask;
  onTaskChange: (task: SelectionTask) => void;
}

/** A named group with one button per way to select the company or the school of a simulation, registering one or choosing an existing one, with the current one pressed. */
export default class TaskSwitch extends Component<TaskSwitchProps> {
  /** Render the buttons in order, with the same width, on a pale track. */
  render() {
    const { name, labels, task: current, onTaskChange } = this.props;
    return (
      <div
        role="group"
        aria-label={name}
        className="mt-6 grid grid-cols-2 rounded-control bg-brand-100 p-1"
      >
        {SelectionTaskOptions.IN_ORDER.map((task) => (
          <button
            key={task}
            type="button"
            aria-pressed={task === current}
            onClick={() => onTaskChange(task)}
            className="min-h-11.5 cursor-pointer rounded-small px-3 font-display text-sm font-semibold text-brand-950 sm:text-base focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-600 aria-pressed:bg-brand-600 aria-pressed:text-white"
          >
            {labels[task]}
          </button>
        ))}
      </div>
    );
  }
}
