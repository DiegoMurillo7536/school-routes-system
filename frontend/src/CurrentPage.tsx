import { Component } from "react";
import AnimationPreviewPage from "./AnimationPreviewPage";
import { SitePaths } from "./constants";
import HomePage from "./HomePage";

/** Shows the page that matches the path the site was opened at: the test animations page at its path, the home page anywhere else. */
export default class CurrentPage extends Component {
  /** Render the page for the current window path. */
  render() {
    if (window.location.pathname === SitePaths.ANIMATION_PREVIEW) {
      return <AnimationPreviewPage />;
    }
    return <HomePage />;
  }
}
