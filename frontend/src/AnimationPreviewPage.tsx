import { SitePaths } from "./constants";
import LocalizedComponent from "./LocalizedComponent";

/** Temporary page where the owner previews the animation options for the home page. */
export default class AnimationPreviewPage extends LocalizedComponent {
  /** Render the page heading, its intro and a link back to the home page. */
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
        </div>
      </main>
    );
  }
}
