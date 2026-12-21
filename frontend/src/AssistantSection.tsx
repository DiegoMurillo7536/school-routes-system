import AssistantAudienceList from "./AssistantAudienceList";
import AssistantIllustration from "./AssistantIllustration";
import AssistantTopicList from "./AssistantTopicList";
import { HomeAnimationClasses, IllustrationFrameClasses } from "./constants";
import LocalizedComponent from "./LocalizedComponent";
import PlayWhenVisible from "./PlayWhenVisible";
import SectionIntro from "./SectionIntro";

/** Section that introduces the AI assistant that answers questions about the route. */
export default class AssistantSection extends LocalizedComponent {
  /** Render the assistant heading and its intro line, then the illustration beside the topics, or above them on narrow screens, and who can use it below. */
  render() {
    return (
      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-6 pt-20 pb-24">
          <SectionIntro
            heading={this.copy.assistantHeading}
            intro={this.copy.assistantIntro}
          />
          <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
            <PlayWhenVisible
              className={`${HomeAnimationClasses.ASSISTANT} ${IllustrationFrameClasses.ASSISTANT}`}
            >
              <AssistantIllustration />
            </PlayWhenVisible>
            <AssistantTopicList />
          </div>
          <AssistantAudienceList />
        </div>
      </section>
    );
  }
}
