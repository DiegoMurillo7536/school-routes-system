import { Component, type ReactNode } from "react";

/** What the section needs: its title and its fields. */
interface FormSectionProps {
  title: string;
  children: ReactNode;
}

/** A titled group of fields of a form, in a tinted box. */
export default class FormSection extends Component<FormSectionProps> {
  /** Render the fields in a column below the title, which floats because a legend that does not is placed over the edge of the box. */
  render() {
    const { title, children } = this.props;
    return (
      <fieldset className="min-w-0 rounded-card bg-brand-50 p-4 sm:p-6">
        <legend className="float-left w-full pb-4 font-display text-xl font-semibold text-brand-950">
          {title}
        </legend>
        <div className="clear-both flex flex-col gap-4.5">{children}</div>
      </fieldset>
    );
  }
}
