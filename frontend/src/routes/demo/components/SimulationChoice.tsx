import { Component, type ReactNode } from "react";

/** What a choice needs: its title, the text that explains it and what goes at its bottom. */
interface SimulationChoiceProps {
  title: string;
  text: string;
  children?: ReactNode;
}

/** One of the choices below the drawing: who the visitor can be in the demo and what they do as that. */
export default class SimulationChoice extends Component<SimulationChoiceProps> {
  /** Render the title, the text and, at the bottom of the choice, its children. */
  render() {
    const { title, text, children } = this.props;
    return (
      <div className="flex flex-col gap-2 px-5 pt-6 pb-7 sm:px-7.5 sm:pt-6.5 sm:pb-7.5">
        <h2 className="text-[25px] leading-tight font-bold text-persian-blue-950">
          {title}
        </h2>
        <p className="leading-normal text-balance text-slate-700">{text}</p>
        <div className="mt-auto flex pt-3">{children}</div>
      </div>
    );
  }
}
