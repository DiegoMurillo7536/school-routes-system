import { Component, type ContextType } from "react";
import { CopyContext } from "./CopyContext";
import ProcessStepList from "./ProcessStepList";

/** Section that introduces how our process works and shows its five steps as islands on a treasure map. */
export default class ProcessSection extends Component {
  static contextType = CopyContext;
  declare context: ContextType<typeof CopyContext>;

  /** Render the wave that opens the sea, the process heading, its intro line and the steps. */
  render() {
    return (
      <section className="relative bg-sea">
        <svg
          viewBox="0 0 1200 40"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-10 w-full bg-white"
        >
          <path
            d="M0 20 Q50 0 100 20 T200 20 T300 20 T400 20 T500 20 T600 20 T700 20 T800 20 T900 20 T1000 20 T1100 20 T1200 20 V40 H0Z"
            className="fill-sea"
          />
        </svg>
        <div className="mx-auto max-w-6xl px-6 pt-12 pb-24">
          <h2 className="text-center text-3xl font-bold tracking-tight text-sea-deep md:text-4xl">
            {this.context.processHeading}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-[17px] leading-relaxed text-sea-ink">
            {this.context.processIntro}
          </p>
          <ProcessStepList />
        </div>
      </section>
    );
  }
}
