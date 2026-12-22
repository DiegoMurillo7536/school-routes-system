import { type ChangeEvent, Component, type Ref } from "react";
import { type DemoFieldCopy } from "./translationConstants";

/** What a demo form field needs: the name that identifies it in the form, its copy and, optionally, the error to show, a ref to reach its input and whom to tell on every change. */
interface DemoTextFieldProps {
  name: string;
  copy: DemoFieldCopy;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
  onValueChange?: (value: string) => void;
}

/** One text input of the demo form, with its label above it, an example as its placeholder and, if its value was rejected, the error below it. */
export default class DemoTextField extends Component<DemoTextFieldProps> {
  /** Pass on what the field holds after each change. */
  private readonly reportValue = (event: ChangeEvent<HTMLInputElement>) => {
    this.props.onValueChange?.(event.target.value);
  };

  /** Render the label, the input it names and the error that describes the input, if there is one. */
  render() {
    const { name, copy, error, inputRef } = this.props;
    const errorId = `${name}-error`;
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={name} className="text-[15px] font-semibold">
          {copy.label}
        </label>
        <input
          ref={inputRef}
          id={name}
          name={name}
          type="text"
          placeholder={copy.placeholder}
          onChange={this.reportValue}
          aria-invalid={error !== undefined}
          aria-describedby={error === undefined ? undefined : errorId}
          className="h-12 w-full rounded-xl border-[1.5px] border-slate-500 bg-white px-3.5 text-base font-medium placeholder:text-slate-500 aria-invalid:border-red-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-persian-blue-400"
        />
        {error !== undefined && (
          <p id={errorId} className="text-[15px] font-medium text-red-700">
            {error}
          </p>
        )}
      </div>
    );
  }
}
