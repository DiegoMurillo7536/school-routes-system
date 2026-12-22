import { type ChangeEvent, Component } from "react";
import { type DemoFieldCopy } from "./translationConstants";

/** What a demo form field needs: the name that identifies it in the form, its copy and, if someone follows what is typed, whom to tell on every change. */
interface DemoTextFieldProps {
  name: string;
  copy: DemoFieldCopy;
  onValueChange?: (value: string) => void;
}

/** One text input of the demo form, with its label above it and an example as its placeholder. */
export default class DemoTextField extends Component<DemoTextFieldProps> {
  /** Pass on what the field holds after each change. */
  private readonly reportValue = (event: ChangeEvent<HTMLInputElement>) => {
    this.props.onValueChange?.(event.target.value);
  };

  /** Render the label and the input it names. */
  render() {
    const { name, copy } = this.props;
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={name} className="text-[15px] font-semibold">
          {copy.label}
        </label>
        <input
          id={name}
          name={name}
          type="text"
          placeholder={copy.placeholder}
          onChange={this.reportValue}
          className="h-12 w-full rounded-xl border-[1.5px] border-slate-500 bg-white px-3.5 text-base font-medium placeholder:text-slate-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-persian-blue-400"
        />
      </div>
    );
  }
}
