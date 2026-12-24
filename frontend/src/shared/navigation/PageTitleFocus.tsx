import { Component } from "react";

/** The path of the open page. */
interface PageTitleFocusProps {
  pathname: string;
}

/** Moves the keyboard focus to the title of the new page when the page changes, so that screen readers announce it. It does nothing when the site opens, because the browser already announces that page. It shows nothing. */
export default class PageTitleFocus extends Component<PageTitleFocusProps> {
  /** Focus the title if the path changed since the last update. */
  componentDidUpdate(previousProps: PageTitleFocusProps) {
    if (previousProps.pathname !== this.props.pathname) {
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
