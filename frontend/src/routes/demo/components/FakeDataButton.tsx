import { SecondaryLook } from "@/routes/demo/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the button needs: what to do when the visitor asks for fake data and, optionally, its side on wide screens, which is the right by default. */
interface FakeDataButtonProps {
  onFill: () => void;
  side?: "left" | "right";
}

/** The dashed button that fills in a task with fake data. */
export default class FakeDataButton extends LocalizedComponent<FakeDataButtonProps> {
  /** Render a button that submits no form, in the full width on phones and on its side on wider screens. */
  render() {
    const { onFill, side = "right" } = this.props;
    return (
      <div className={`mt-6 flex ${side === "right" ? "justify-end" : ""}`}>
        <button
          type="button"
          onClick={onFill}
          className={`min-h-12 w-full cursor-pointer border-dashed sm:w-auto ${SecondaryLook.CLASSES}`}
        >
          {this.copy.busFakeData}
        </button>
      </div>
    );
  }
}
