import FailureAlert from "@/routes/demo/components/FailureAlert";
import LocalizedComponent from "@/shared/language/LocalizedComponent";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";

/** What the message needs: the text that says what could not be loaded, and how to load it again, which ends once the server has answered. If that works, the parent takes this message off the page. */
interface LoadingFailureProps {
  message: string;
  onRetry: () => Promise<void>;
}

/** The state of LoadingFailure: whether a retry is waiting for the server's answer. */
interface LoadingFailureState {
  retrying: boolean;
}

/** Message shown instead of a list that cannot be loaded, which offers to try again. */
export default class LoadingFailure extends LocalizedComponent<
  LoadingFailureProps,
  LoadingFailureState
> {
  state: LoadingFailureState = { retrying: false };

  /** Whether a retry is waiting for the server's answer. It is not only state because a second press must see it at once. */
  private isRetrying = false;

  /** Load the list again, unless a retry is already on its way. */
  private readonly retry = async () => {
    if (this.isRetrying) {
      return;
    }
    this.isRetrying = true;
    this.setState({ retrying: true });
    await this.props.onRetry();
    this.isRetrying = false;
    this.setState({ retrying: false });
  };

  /** Render the alert and the button. While retrying, the alert is empty, so that another failure is announced again, and the button stays, so that it keeps the keyboard focus. */
  render() {
    return (
      <div className="mt-6">
        <FailureAlert
          message={this.state.retrying ? undefined : this.props.message}
        />
        <PrimaryButton type="button" onClick={this.retry}>
          {this.copy.demoLoadAgain}
        </PrimaryButton>
      </div>
    );
  }
}
