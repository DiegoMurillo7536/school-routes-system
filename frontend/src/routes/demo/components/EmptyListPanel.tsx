import { Component } from "react";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";

/** What the panel needs: the news that there is nothing to list, the text of the button and what to do when the visitor presses it. */
interface EmptyListPanelProps {
  heading: string;
  registerLabel: string;
  onRegister: () => void;
}

/** Panel shown instead of a list that is empty, which offers to register the first one. */
export default class EmptyListPanel extends Component<EmptyListPanelProps> {
  /** Render the heading and the button, which is only as wide as its label needs. */
  render() {
    const { heading, registerLabel, onRegister } = this.props;
    return (
      <div className="mt-6 rounded-card bg-brand-50 p-7">
        <h2 className="text-xl font-semibold wrap-anywhere text-brand-950">
          {heading}
        </h2>
        <div className="mt-5 w-fit">
          <PrimaryButton type="button" onClick={onRegister}>
            {registerLabel}
          </PrimaryButton>
        </div>
      </div>
    );
  }
}
