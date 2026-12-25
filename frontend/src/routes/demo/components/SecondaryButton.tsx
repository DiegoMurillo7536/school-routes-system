import { Component, type ComponentPropsWithoutRef } from "react";

/** What the button takes: everything a native button does, except its look. */
type SecondaryButtonProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "className"
>;

/** The outlined button for the other action beside a primary button, as wide as its text. */
export default class SecondaryButton extends Component<SecondaryButtonProps> {
  /** Render a native button with the secondary look. */
  render() {
    return (
      <button
        {...this.props}
        className="min-h-13 shrink-0 cursor-pointer rounded-control border-[1.5px] border-brand-600 bg-white px-5.5 font-display text-base font-semibold text-brand-700 hover:bg-brand-50 hover:text-brand-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      />
    );
  }
}
