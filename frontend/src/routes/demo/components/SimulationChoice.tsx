import { Component } from "react";

/** What a choice needs: its title and the text that explains it. */
interface SimulationChoiceProps {
  title: string;
  text: string;
}

/** One of the choices below the drawing: who the visitor can be in the demo and what they do as that. */
export default class SimulationChoice extends Component<SimulationChoiceProps> {
  /** Render the title and the text. */
  render() {
    const { title, text } = this.props;
    return (
      <div className="flex flex-col gap-2 px-5 pt-6 pb-7 sm:px-7.5 sm:pt-6.5 sm:pb-7.5">
        <h2 className="text-[25px] leading-tight font-bold text-persian-blue-950">
          {title}
        </h2>
        <p className="leading-normal text-balance text-slate-700">{text}</p>
      </div>
    );
  }
}
