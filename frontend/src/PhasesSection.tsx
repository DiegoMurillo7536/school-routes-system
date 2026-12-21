import { Component } from "react";
import { IndexPageCopy } from "./constants";
import PhaseList from "./PhaseList";

/** Section that introduces how our process works and shows the phase cards. */
export default class PhasesSection extends Component {
  /** Render the process heading, its intro line and the phase cards. */
  render() {
    return (
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <h2 className="text-3xl font-semibold tracking-tight text-persian-blue-950 md:text-4xl">
          {IndexPageCopy.PROCESS_HEADING}
        </h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          {IndexPageCopy.PROCESS_INTRO}
        </p>
        <PhaseList />
      </section>
    );
  }
}
