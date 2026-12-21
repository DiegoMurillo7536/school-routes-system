import type { ComponentType } from "react";
import "./AnimationPreviewPage.css";
import AssistantIllustration from "./AssistantIllustration";
import {
  AnimationPreviewOptionClasses,
  IllustrationFrameClasses,
  SitePaths,
} from "./constants";
import HeroIllustration from "./HeroIllustration";
import LocalizedComponent from "./LocalizedComponent";
import ProcessRouteIllustration from "./ProcessRouteIllustration";

/** Temporary page where the owner previews the animation options for the home page. */
export default class AnimationPreviewPage extends LocalizedComponent {
  /** The real illustration each option animates, with the classes of the box that holds it, in the same order as the options. */
  private static readonly ILLUSTRATIONS_IN_ORDER: readonly {
    Illustration: ComponentType;
    frameClassName: string;
  }[] = [
    { Illustration: HeroIllustration, frameClassName: IllustrationFrameClasses.FULL_WIDTH },
    { Illustration: ProcessRouteIllustration, frameClassName: IllustrationFrameClasses.FULL_WIDTH },
    { Illustration: AssistantIllustration, frameClassName: IllustrationFrameClasses.ASSISTANT },
  ];

  /** Render the options one above the other, each a white card with its name, its sentence and its illustration at the width it has on the home page. */
  private renderOptions() {
    return (
      <ul role="list" className="mt-12 flex flex-col gap-8">
        {this.copy.animationPreviewOptions.map((option, index) => {
          const { Illustration, frameClassName } =
            AnimationPreviewPage.ILLUSTRATIONS_IN_ORDER[index];
          return (
            <li
              key={index}
              className={`flex flex-col gap-5 rounded-[28px] bg-white p-7 ${AnimationPreviewOptionClasses.IN_ORDER[index]}`}
            >
              <div>
                <h2 className="text-[22px] font-semibold text-persian-blue-950">
                  {option.name}
                </h2>
                <p className="mt-2 text-base leading-[1.55] text-slate-700">
                  {option.sentence}
                </p>
              </div>
              <div className={frameClassName}>
                <Illustration />
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  /** Render the page heading, its intro, a link back to the home page and the animation options. */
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
          {this.renderOptions()}
        </div>
      </main>
    );
  }
}
