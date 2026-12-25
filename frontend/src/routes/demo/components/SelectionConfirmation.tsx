import { Component } from "react";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";

/** What the confirmation needs: the name of the school or the company as the server saved it, and what to say after that name. */
interface SelectionConfirmationProps {
  name: string;
  outcome: string;
}

/** Panel that announces the school or the company selected for the demo. */
export default class SelectionConfirmation extends Component<SelectionConfirmationProps> {
  /** Render the message as a status, beside a check mark hidden from assistive technology. */
  render() {
    const { name, outcome } = this.props;
    return (
      <div
        role="status"
        className="mt-6 flex items-start gap-4 rounded-card bg-brand-50 p-7"
      >
        <svg
          viewBox="0 0 32 32"
          width="32"
          height="32"
          aria-hidden="true"
          className="shrink-0 text-brand-600"
        >
          <circle cx="16" cy="16" r="16" fill="currentColor" />
          <path
            d="M9.5 16.5 l4.5 4.5 l8.5 -9"
            stroke={Palette.WHITE}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="min-w-0 self-center text-lg leading-normal font-medium wrap-anywhere text-brand-950">
          {`"${name}" ${outcome}`}
        </p>
      </div>
    );
  }
}
