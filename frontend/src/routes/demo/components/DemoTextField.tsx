import { type ChangeEvent, Component } from "react";
import ErrorText from "@/routes/demo/components/ErrorText";
import { type DemoFieldCopy } from "@/shared/language/translationConstants";

/** What a demo form field needs: the name that identifies it in the form, its copy, and, optionally, what it holds, the error to show and whom to tell on every change. Without a value, the input keeps what the visitor types by itself. */
interface DemoTextFieldProps {
  name: string;
  copy: DemoFieldCopy;
  value?: string;
  error?: string;
  onValueChange?: (value: string) => void;
}

/** One required text input of the demo form, with its label above it, an example as its placeholder and, if its value was rejected, the error below it. */
export default class DemoTextField extends Component<DemoTextFieldProps> {
  /** Pass on what the field holds after each change, if there is someone to tell. */
  private readonly reportValue = (event: ChangeEvent<HTMLInputElement>) => {
    this.props.onValueChange?.(event.target.value);
  };

  /** Render the label, the input it names and the error that describes the input, if there is one. */
  render() {
    const { name, copy, value, error } = this.props;
    const errorId = `${name}-error`;
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={name} className="text-base font-semibold">
          {copy.label}
        </label>
        <input
          id={name}
          name={name}
          type="text"
          value={value}
          placeholder={copy.placeholder}
          onChange={this.reportValue}
          aria-required
          aria-invalid={error !== undefined}
          aria-describedby={error === undefined ? undefined : errorId}
          className="h-12 w-full rounded-control border-[1.5px] border-slate-500 bg-white px-3.5 text-base font-medium placeholder:text-slate-500 aria-invalid:border-error focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        />
        {error !== undefined && <ErrorText id={errorId}>{error}</ErrorText>}
      </div>
    );
  }
}
