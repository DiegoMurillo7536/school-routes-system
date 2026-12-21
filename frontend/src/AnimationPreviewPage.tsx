import "./AnimationPreviewPage.css";
import AssistantIllustration from "./AssistantIllustration";
import AnimationPreviewOption, {
  type AnimationPreviewIllustration,
} from "./AnimationPreviewOption";
import { IllustrationFrameClasses, SitePaths } from "./constants";
import HeroIllustration from "./HeroIllustration";
import LocalizedComponent from "./LocalizedComponent";
import { MotionPreference } from "./MotionPreference";
import ProcessRouteIllustration from "./ProcessRouteIllustration";

/** Temporary page where the owner previews the animation options for the home page. */
export default class AnimationPreviewPage extends LocalizedComponent {
  /** The real illustration each option animates, with the classes of the box that holds it, in the same order as the options. */
  private static readonly ILLUSTRATIONS_IN_ORDER: readonly AnimationPreviewIllustration[] = [
    { Illustration: HeroIllustration, frameClassName: IllustrationFrameClasses.FULL_WIDTH },
    { Illustration: ProcessRouteIllustration, frameClassName: IllustrationFrameClasses.FULL_WIDTH },
    { Illustration: AssistantIllustration, frameClassName: IllustrationFrameClasses.ASSISTANT },
  ];

  /** Render the options one above the other, each with its illustration at the width it has on the home page. */
  private renderOptions() {
    return (
      <ul role="list" className="mt-12 flex flex-col gap-8">
        {AnimationPreviewPage.ILLUSTRATIONS_IN_ORDER.map(
          (illustration, index) => (
            <AnimationPreviewOption
              key={index}
              index={index}
              illustration={illustration}
            />
          ),
        )}
      </ul>
    );
  }

  /** Render a note saying the animations are paused when the device asks for reduced motion, and nothing otherwise. */
  private renderReducedMotionNote() {
    if (!MotionPreference.prefersReduced()) {
      return null;
    }
    return (
      <div
        role="status"
        className="mt-8 flex max-w-[580px] items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4"
      >
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-200 text-xs font-bold text-amber-900"
        >
          ❚❚
        </span>
        <p className="text-[15px] leading-relaxed text-amber-950">
          {this.copy.animationPreviewReducedMotionNote}
        </p>
      </div>
    );
  }

  /** Render the page heading, its intro, a link back to the home page, the reduced motion note when it applies and the animation options. */
  render() {
    return (
      <main className="flex-1 bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h1 className="text-3xl font-bold text-persian-blue-950 md:text-[40px] md:leading-tight">
            {this.copy.animationPreviewHeading}
          </h1>
          <p className="mt-3 max-w-[580px] text-[17px] leading-relaxed text-slate-600">
            {this.copy.animationPreviewIntro}
          </p>
          <a
            href={SitePaths.HOME}
            className="mt-8 inline-block rounded-sm font-semibold text-persian-blue-600 underline underline-offset-4 hover:text-persian-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persian-blue-600"
          >
            {this.copy.animationPreviewBackLink}
          </a>
          {this.renderReducedMotionNote()}
          {this.renderOptions()}
        </div>
      </main>
    );
  }
}
