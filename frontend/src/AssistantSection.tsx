import { Component } from "react";
import AssistantIllustration from "./AssistantIllustration";
import { AssistantSectionCopy } from "./constants";

/** Section that introduces the AI assistant that answers questions about the route. */
export default class AssistantSection extends Component {
  /** Render the assistant heading, its intro line and the illustration. */
  render() {
    return (
      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-6 pt-20 pb-24">
          <h2 className="text-center text-3xl font-bold text-persian-blue-950 md:text-[40px] md:leading-tight">
            {AssistantSectionCopy.HEADING}
          </h2>
          <p className="mx-auto mt-3 max-w-[580px] text-center text-[17px] leading-relaxed text-slate-600">
            {AssistantSectionCopy.INTRO}
          </p>
          <div className="mx-auto mt-12 max-w-[540px]">
            <AssistantIllustration />
          </div>
        </div>
      </section>
    );
  }
}
