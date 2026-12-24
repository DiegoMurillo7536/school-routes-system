import { Component, type ReactNode } from "react";
import { HomeAnimationState } from "../constants";
import { MotionPreference } from "../utils/MotionPreference";
import "./HomeAnimations.css";

/** The props of PlayOnOpen: the classes of its wrapper and the illustration it animates. */
interface PlayOnOpenProps {
  className: string;
  children: ReactNode;
}

/** A wrapper that plays its illustration's animation as soon as the page opens, without waiting for it to scroll into view. */
export default class PlayOnOpen extends Component<PlayOnOpenProps> {
  /** Return the animation state of the wrapper: still when the device asks for reduced motion, otherwise playing. */
  private static animation() {
    return MotionPreference.prefersReduced()
      ? HomeAnimationState.STILL
      : HomeAnimationState.PLAYING;
  }

  /** Render the wrapper with its animation state around the illustration. */
  render() {
    return (
      <div
        className={this.props.className}
        {...{ [HomeAnimationState.ATTRIBUTE]: PlayOnOpen.animation() }}
      >
        {this.props.children}
      </div>
    );
  }
}
