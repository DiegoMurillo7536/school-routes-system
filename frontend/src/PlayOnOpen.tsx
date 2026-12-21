import { Component, type ReactNode } from "react";
import { HomeAnimationState } from "./constants";
import "./HomeAnimations.css";

/** The props of PlayOnOpen: the classes of its wrapper and the illustration it animates. */
interface PlayOnOpenProps {
  className: string;
  children: ReactNode;
}

/** A wrapper that plays its illustration's animation as soon as the page opens, without waiting for it to scroll into view. */
export default class PlayOnOpen extends Component<PlayOnOpenProps> {
  /** Render the wrapper with a playing animation state around the illustration. */
  render() {
    return (
      <div
        className={this.props.className}
        {...{ [HomeAnimationState.ATTRIBUTE]: HomeAnimationState.PLAYING }}
      >
        {this.props.children}
      </div>
    );
  }
}
