import AssistantAudienceList from "./AssistantAudienceList";
import AssistantIllustration from "./AssistantIllustration";
import AssistantTopicList from "./AssistantTopicList";
import LocalizedComponent from "./LocalizedComponent";

/** Section that introduces the AI assistant that answers questions about the route. */
export default class AssistantSection extends LocalizedComponent {
  /** Render the assistant heading and its intro line, then the illustration beside the topics, or above them on narrow screens, and who can use it below. */
  render() {
    return (
      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-6 pt-20 pb-24">
          <h2 className="text-center text-3xl font-bold text-persian-blue-950 md:text-[40px] md:leading-tight">
            {this.context.assistantHeading}
          </h2>
          <p className="mx-auto mt-3 max-w-[580px] text-center text-[17px] leading-relaxed text-slate-600">
            {this.context.assistantIntro}
          </p>
          <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
            <div className="mx-auto w-full max-w-[540px]">
              <AssistantIllustration />
            </div>
            <AssistantTopicList />
          </div>
          <AssistantAudienceList />
        </div>
      </section>
    );
  }
}
