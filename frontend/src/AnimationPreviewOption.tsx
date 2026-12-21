import type { ComponentType } from "react";
import { AnimationPreviewOptionClasses } from "./constants";
import LocalizedComponent from "./LocalizedComponent";

/** The real illustration an animation option animates, with the classes of the box that holds it. */
export interface AnimationPreviewIllustration {
  Illustration: ComponentType;
  frameClassName: string;
}

/** What one animation option needs: its place in the page order and the illustration it animates. */
interface AnimationPreviewOptionProps {
  index: number;
  illustration: AnimationPreviewIllustration;
}

/** How many times the visitor has asked this option to play again. */
interface AnimationPreviewOptionState {
  replayCount: number;
}

/** One animation option of the test animations page: its name, its sentence, its illustration and a button that plays only this option again. */
export default class AnimationPreviewOption extends LocalizedComponent<
  AnimationPreviewOptionProps,
  AnimationPreviewOptionState
> {
  state: AnimationPreviewOptionState = { replayCount: 0 };

  /** Redraw this option's illustration, so its animations start again from the beginning. */
  private readonly playAgain = () => {
    this.setState(({ replayCount }) => ({ replayCount: replayCount + 1 }));
  };

  /** Render the option as a white card, with the play again button under the illustration. */
  render() {
    const {
      index,
      illustration: { Illustration, frameClassName },
    } = this.props;
    const option = this.copy.animationPreviewOptions[index];
    return (
      <li
        className={`flex flex-col gap-5 rounded-[28px] bg-white p-7 ${AnimationPreviewOptionClasses.IN_ORDER[index]}`}
      >
        <div>
          <h2 className="text-[22px] font-semibold text-persian-blue-950">
            {option.name}
          </h2>
          <p className="mt-2 text-base leading-[1.55] text-slate-700">
            {option.sentence}
          </p>
        </div>
        <div key={this.state.replayCount} className={frameClassName}>
          <Illustration />
        </div>
        <button
          type="button"
          aria-label={option.playAgainButtonName}
          onClick={this.playAgain}
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-full px-4 font-semibold text-persian-blue-600 ring-1 ring-persian-blue-200 hover:text-persian-blue-800 hover:ring-persian-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persian-blue-600"
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          {this.copy.animationPreviewPlayAgainButton}
        </button>
      </li>
    );
  }
}
