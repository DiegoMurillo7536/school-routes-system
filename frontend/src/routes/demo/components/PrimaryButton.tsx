import { Component, type ComponentPropsWithoutRef } from "react";
import { PrimaryLook } from "@/routes/demo/constants";

/** What the button takes: everything a native button does, except its look. */
type PrimaryButtonProps = Omit<ComponentPropsWithoutRef<"button">, "className">;

/** The full-width button for the main action of a form, a list or a message. */
export default class PrimaryButton extends Component<PrimaryButtonProps> {
  /** Render a native button with the primary look. */
  render() {
    return (
      <button
        {...this.props}
        className={`min-h-13 w-full cursor-pointer ${PrimaryLook.CLASSES}`}
      />
    );
  }
}
