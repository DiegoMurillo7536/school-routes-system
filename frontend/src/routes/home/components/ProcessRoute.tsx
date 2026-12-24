import { Component } from "react";
import { Animation } from "@/shared/animations/Animation";

/** The props of ProcessRoute: the classes that place and show the route. */
interface ProcessRouteProps {
  className: string;
}

/** The dashed treasure-map route that joins the five process islands when they share one row. */
export default class ProcessRoute extends Component<ProcessRouteProps> {
  /** Render the route as a decorative drawing stretched over the row of islands, revealed from left to right. */
  render() {
    return (
      <svg
        {...Animation.draw()}
        viewBox="0 0 1000 150"
        preserveAspectRatio="none"
        aria-hidden="true"
        className={this.props.className}
      >
        <path
          d="M100 100 C150 150 250 50 300 100 C350 150 450 50 500 100 C550 150 650 50 700 100 C750 150 850 50 900 100"
          fill="none"
          className="stroke-map-route"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="10 10"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }
}
