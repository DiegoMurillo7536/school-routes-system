import { SecondaryLook } from "@/routes/demo/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the button needs: what to do when the visitor asks for fake data. */
interface FakeDataButtonProps {
  onFill: () => void;
}

/** The dashed button that fills in a task with fake data. */
export default class FakeDataButton extends LocalizedComponent<FakeDataButtonProps> {
  /** Render a button that submits no form, in the full width on phones and on the right on wider screens. */
  render() {
    return (
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={this.props.onFill}
          className={`min-h-12 w-full cursor-pointer border-dashed sm:w-auto ${SecondaryLook.CLASSES}`}
        >
          {this.copy.busFakeData}
        </button>
      </div>
    );
  }
}
