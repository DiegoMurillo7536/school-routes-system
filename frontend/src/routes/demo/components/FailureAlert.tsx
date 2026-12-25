import { Component } from "react";

/** What the alert needs: the text that says what failed, or undefined while there is nothing to say. */
interface FailureAlertProps {
  message?: string;
}

/** Alert that a request to the server failed, above the button that sends it again. Keep it on the page while it has no message, because screen readers may miss an alert that appears together with its text. */
export default class FailureAlert extends Component<FailureAlertProps> {
  /** Render the alert, which is empty and takes no space until it has a message. */
  render() {
    const { message } = this.props;
    return (
      <div role="alert">
        {message && (
          <p className="mb-4 rounded-control bg-error-soft px-3.5 py-3 text-base font-medium text-error">
            {message}
          </p>
        )}
      </div>
    );
  }
}
