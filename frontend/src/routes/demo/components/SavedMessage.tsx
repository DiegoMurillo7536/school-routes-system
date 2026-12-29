import { Component, type PropsWithChildren } from "react";

/** The message that something was saved, above the list that has it. */
export default class SavedMessage extends Component<PropsWithChildren> {
  /** Render the message as a status in a tinted box. */
  render() {
    return (
      <p
        role="status"
        className="mt-6 rounded-control bg-brand-50 px-4 py-3.5 text-base leading-normal wrap-anywhere text-brand-950"
      >
        {this.props.children}
      </p>
    );
  }
}
