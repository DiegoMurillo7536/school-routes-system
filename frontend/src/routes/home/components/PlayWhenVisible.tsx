import { Component, createRef, type ReactNode } from "react";
import { AnimationState } from "@/shared/animations/constants";
import { MotionPreference } from "@/shared/animations/MotionPreference";
import "@/routes/home/components/HomeAnimations.css";
import "@/shared/animations/AnimationStyles.css";

/** The props of PlayWhenVisible: the classes of its wrapper and the illustration it animates. */
interface PlayWhenVisibleProps {
  className: string;
  children: ReactNode;
}

/** Whether the wrapped animation is waiting to be seen, already playing, or kept still. */
interface PlayWhenVisibleState {
  animation: string;
}

/** A wrapper that keeps its illustration's animation waiting until the wrapper scrolls into view, then plays it once for good. */
export default class PlayWhenVisible extends Component<
  PlayWhenVisibleProps,
  PlayWhenVisibleState
> {
  /** The wrapper element that the browser's visibility check watches. */
  private readonly wrapper = createRef<HTMLDivElement>();

  /** The browser's visibility check, while it still watches the wrapper. */
  private observer: IntersectionObserver | null = null;

  /** Stay still when the device asks for reduced motion, otherwise start waiting when the browser can tell visibility, or play at once when it cannot. */
  constructor(props: PlayWhenVisibleProps) {
    super(props);
    this.state = { animation: PlayWhenVisible.initialAnimation() };
  }

  /** Return the animation state the wrapper starts in. */
  private static initialAnimation() {
    if (MotionPreference.prefersReduced()) {
      return AnimationState.STILL;
    }
    return PlayWhenVisible.canWatchVisibility()
      ? AnimationState.WAITING
      : AnimationState.PLAYING;
  }

  /** Tell whether the browser has a visibility check (IntersectionObserver). */
  private static canWatchVisibility() {
    return typeof window.IntersectionObserver === "function";
  }

  /** Start watching the wrapper, when the animation is waiting to be seen. */
  componentDidMount() {
    const wrapper = this.wrapper.current;
    if (this.state.animation !== AnimationState.WAITING || !wrapper) {
      return;
    }
    this.observer = new window.IntersectionObserver(this.handleVisibility, {
      threshold: AnimationState.VISIBLE_THRESHOLD,
    });
    this.observer.observe(wrapper);
  }

  /** Stop watching the wrapper when it leaves the page. */
  componentWillUnmount() {
    this.stopWatching();
  }

  /** Play the animation the first time the wrapper is visible, and stop watching it from then on. */
  private readonly handleVisibility = (
    entries: IntersectionObserverEntry[],
  ) => {
    if (!entries.some((entry) => entry.isIntersecting)) {
      return;
    }
    this.stopWatching();
    this.setState({ animation: AnimationState.PLAYING });
  };

  /** Disconnect the visibility check, if it is still watching. */
  private stopWatching() {
    this.observer?.disconnect();
    this.observer = null;
  }

  /** Render the wrapper with its animation state around the illustration. */
  render() {
    return (
      <div
        ref={this.wrapper}
        className={this.props.className}
        {...{ [AnimationState.ATTRIBUTE]: this.state.animation }}
      >
        {this.props.children}
      </div>
    );
  }
}
