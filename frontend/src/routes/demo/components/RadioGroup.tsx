import { Component, type ReactNode } from "react";
import ErrorText from "@/routes/demo/components/ErrorText";

/** What the group needs: the name of its field, which gives its error an id, its title, its radios and, if the choice was rejected, the error to show. */
interface RadioGroupProps {
  name: string;
  legend: string;
  children: ReactNode;
  error?: string;
}

/** A titled group of radios of a form, with the error of its field below them. */
export default class RadioGroup extends Component<RadioGroupProps> {
  /** Render the title, the radios and the error that describes the group, if there is one. */
  render() {
    const { name, legend, children, error } = this.props;
    const errorId = `${name}-error`;
    return (
      <fieldset
        className="min-w-0"
        aria-describedby={error === undefined ? undefined : errorId}
      >
        <legend className="text-base font-semibold">{legend}</legend>
        {children}
        {error !== undefined && (
          <div className="mt-1.5">
            <ErrorText id={errorId}>{error}</ErrorText>
          </div>
        )}
      </fieldset>
    );
  }
}
