import { Component, type ComponentPropsWithoutRef } from "react";
import { SecondaryLook } from "@/routes/demo/constants";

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
        className={`min-h-13 shrink-0 cursor-pointer ${SecondaryLook.CLASSES}`}
      />
    );
  }
}
