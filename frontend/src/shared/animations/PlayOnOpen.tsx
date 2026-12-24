import { Component, type ReactNode } from "react";
import { AnimationState } from "@/shared/animations/constants";
import { MotionPreference } from "@/shared/animations/MotionPreference";
import "@/shared/animations/AnimationStyles.css";

/** The props of PlayOnOpen: the classes of its wrapper and the content whose parts it animates. */
interface PlayOnOpenProps {
  className: string;
  children: ReactNode;
}

/** A wrapper that plays the movements of its parts as soon as the page opens, without waiting for it to scroll into view. */
export default class PlayOnOpen extends Component<PlayOnOpenProps> {
  /** Return the animation state of the wrapper: still when the device asks for reduced motion, otherwise playing. */
  private static animation() {
    return MotionPreference.prefersReduced()
      ? AnimationState.STILL
      : AnimationState.PLAYING;
  }

  /** Render the wrapper with its animation state around the content. */
  render() {
    return (
      <div
        className={this.props.className}
        {...{ [AnimationState.ATTRIBUTE]: PlayOnOpen.animation() }}
      >
        {this.props.children}
      </div>
    );
  }
}
