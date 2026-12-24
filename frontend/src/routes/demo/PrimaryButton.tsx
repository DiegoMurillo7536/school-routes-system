import { Component, type ComponentPropsWithoutRef } from "react";

/** What the button takes: everything a native button does, except its look. */
type PrimaryButtonProps = Omit<ComponentPropsWithoutRef<"button">, "className">;

/** The full-width button for the main action of a form, a list or a message. */
export default class PrimaryButton extends Component<PrimaryButtonProps> {
  /** Render a native button with the primary look. */
  render() {
    return (
      <button
        {...this.props}
        className="min-h-13 w-full cursor-pointer rounded-[14px] bg-persian-blue-600 px-6 font-display text-[17px] font-semibold text-white hover:bg-persian-blue-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-persian-blue-400"
      />
    );
  }
}
