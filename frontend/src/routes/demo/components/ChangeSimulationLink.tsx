import { Link } from "react-router";
import { PagePaths } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** The link above the title of a simulation that goes back to choose what to simulate. */
export default class ChangeSimulationLink extends LocalizedComponent {
  /** Render the link as wide as its text, after a left arrow hidden from assistive technology. */
  render() {
    return (
      <Link
        to={PagePaths.DEMO}
        className="mb-1.5 inline-flex min-h-11 items-center gap-2 rounded-md text-[15px] font-semibold text-persian-blue-700 decoration-2 underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-persian-blue-400"
      >
        <svg
          viewBox="0 0 20 20"
          width="18"
          height="18"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M12 4 L6 10 L12 16"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {this.copy.changeSimulationLink}
      </Link>
    );
  }
}
