import LocalizedComponent from "./LocalizedComponent";
import { MotionPreference } from "./MotionPreference";

/** Note on the test animations page that tells the visitor the animations are paused because their device asks for reduced motion. */
export default class ReducedMotionNote extends LocalizedComponent {
  /** Render the note with a pause icon hidden from assistive technology when the device asks for reduced motion, and nothing otherwise. */
  render() {
    if (!MotionPreference.prefersReduced()) {
      return null;
    }
    return (
      <div
        role="status"
        className="mt-8 flex max-w-[580px] items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4"
      >
        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-200 text-amber-900">
          <svg
            viewBox="0 0 24 24"
            width="12"
            height="12"
            aria-hidden="true"
            fill="currentColor"
          >
            <rect x="5" y="4" width="5" height="16" rx="1" />
            <rect x="14" y="4" width="5" height="16" rx="1" />
          </svg>
        </span>
        <p className="text-[15px] leading-relaxed text-amber-950">
          {this.copy.animationPreviewReducedMotionNote}
        </p>
      </div>
    );
  }
}
