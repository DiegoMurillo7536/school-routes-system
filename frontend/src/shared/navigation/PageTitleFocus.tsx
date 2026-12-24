import { Component, type ContextType } from "react";
import { UNSAFE_LocationContext as LocationContext } from "react-router";

/** Moves the keyboard focus to the title of the new page when the page changes, so that screen readers announce it. It does nothing when the site opens, because the browser already announces that page. It shows nothing. It reads the location from the router's context because the router's public way to read it is a hook, which a class cannot use. */
export default class PageTitleFocus extends Component {
  static contextType = LocationContext;
  declare context: ContextType<typeof LocationContext>;

  /** The path of the page that was open after the last update. */
  private openPath?: string;

  /** Remember the path the site opened at. */
  componentDidMount() {
    this.openPath = this.context.location.pathname;
  }

  /** Focus the title if the path changed since the last update. */
  componentDidUpdate() {
    const { pathname } = this.context.location;
    if (pathname !== this.openPath) {
      this.openPath = pathname;
      this.focusTitle();
    }
  }

  /** Focus the level 1 heading of the open page without scrolling to it, because ScrollRestoration decides the scroll position. A heading only takes the focus with a tabindex, and -1 keeps it out of the tab order. */
  private focusTitle() {
    const title = document.querySelector("h1");
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }

  /** Render nothing. */
  render() {
    return null;
  }
}
