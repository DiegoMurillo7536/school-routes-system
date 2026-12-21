import { SitePaths } from "./constants";
import LocalizedComponent from "./LocalizedComponent";

/** Small, muted footer with the product name and a link to the test animations page. */
export default class SiteFooter extends LocalizedComponent {
  /** Render the footer note and, after it, the link to the test animations page. */
  render() {
    return (
      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-8 text-sm text-slate-500 sm:px-6">
          <p>{this.copy.footerNote}</p>
          <a
            href={SitePaths.ANIMATION_PREVIEW}
            className="rounded-sm text-slate-500 underline underline-offset-4 hover:text-persian-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persian-blue-600"
          >
            {this.copy.animationPreviewLink}
          </a>
        </div>
      </footer>
    );
  }
}
