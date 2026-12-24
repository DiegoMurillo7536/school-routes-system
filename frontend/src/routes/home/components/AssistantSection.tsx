import AssistantAudienceList from "@/routes/home/components/AssistantAudienceList";
import AssistantIllustration from "@/routes/home/components/AssistantIllustration";
import AssistantTopicList from "@/routes/home/components/AssistantTopicList";
import { HomeAnimationClasses } from "@/routes/home/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";
import PlayWhenVisible from "@/shared/animations/PlayWhenVisible";
import SectionIntro from "@/routes/home/components/SectionIntro";
import "@/routes/home/components/HomeAnimations.css";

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
              className={`${HomeAnimationClasses.ASSISTANT} mx-auto w-full max-w-[540px]`}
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
