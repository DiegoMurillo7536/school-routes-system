import { Component, type ReactNode } from "react";

/** What the error needs: its text and the id with which the element it is about names it as its description. */
interface ErrorTextProps {
  id: string;
  children: ReactNode;
}

/** The text of an error in the demo, below the field or the list it is about. */
export default class ErrorText extends Component<ErrorTextProps> {
  /** Render the text in a paragraph with the error look. */
  render() {
    const { id, children } = this.props;
    return (
      <p id={id} className="text-[15px] font-medium text-red-700">
        {children}
      </p>
    );
  }
}
