import LocalizedComponent from "./LocalizedComponent";
import PrimaryButton from "./PrimaryButton";

/** What the message needs: whether the companies are being loaded again, and what to do when the visitor asks for that. */
interface CompaniesLoadingFailureProps {
  retrying: boolean;
  onRetry: () => void;
}

/** Message shown instead of the list when the companies cannot be loaded, which offers to try again. */
export default class CompaniesLoadingFailure extends LocalizedComponent<CompaniesLoadingFailureProps> {
  /** Render the alert and the button. While retrying, the alert is empty, so that another failure is announced again, and the button stays, so that it keeps the keyboard focus. */
  render() {
    const { retrying, onRetry } = this.props;
    return (
      <div className="mt-6">
        <div role="alert">
          {!retrying && (
            <p className="mb-4 rounded-xl bg-red-50 px-3.5 py-3 text-[15px] font-medium text-red-800">
              {this.copy.demoLoadingFailed}
            </p>
          )}
        </div>
        <PrimaryButton type="button" onClick={onRetry}>
          {this.copy.demoLoadAgain}
        </PrimaryButton>
      </div>
    );
  }
}
