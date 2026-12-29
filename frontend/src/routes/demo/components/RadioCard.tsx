import { Component, type ComponentPropsWithoutRef } from "react";

/** What the card takes: everything a native radio does, except its type and its look, and the label to show beside it as its children. */
type RadioCardProps = Omit<
  ComponentPropsWithoutRef<"input">,
  "type" | "className"
>;

/** One option of a group of radios, as a card that can be pressed anywhere. */
export default class RadioCard extends Component<RadioCardProps> {
  /** Render the radio and its label inside the card, which shows whether the radio is checked or has the focus. */
  render() {
    const { children, ...radio } = this.props;
    return (
      <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-control border-[1.5px] border-slate-500 bg-white px-3.5 text-base font-medium has-checked:border-brand-600 has-checked:bg-brand-50 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600">
        <input
          {...radio}
          type="radio"
          className="size-5 cursor-pointer accent-brand-600 outline-none"
        />
        {children}
      </label>
    );
  }
}
