import LocalizedComponent from "./LocalizedComponent";

/** What the confirmation needs: the name of the company as the server saved it. */
interface CompanyConfirmationProps {
  companyName: string;
}

/** Panel that announces that the company was created and is the one selected for the demo. */
export default class CompanyConfirmation extends LocalizedComponent<CompanyConfirmationProps> {
  /** Render the message as a status, beside a check mark hidden from assistive technology. */
  render() {
    return (
      <div
        role="status"
        className="mt-6 flex items-start gap-4 rounded-[18px] bg-persian-blue-50 p-7"
      >
        <svg
          viewBox="0 0 32 32"
          width="32"
          height="32"
          aria-hidden="true"
          className="shrink-0 text-persian-blue-600"
        >
          <circle cx="16" cy="16" r="16" fill="currentColor" />
          <path
            d="M9.5 16.5 l4.5 4.5 l8.5 -9"
            stroke="white"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="min-w-0 self-center text-lg leading-normal font-medium wrap-anywhere text-persian-blue-950">
          {`"${this.props.companyName}" ${this.copy.demoCompanyCreated}`}
        </p>
      </div>
    );
  }
}
