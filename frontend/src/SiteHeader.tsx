import { Component } from "react";
import { IndexPageCopy } from "./constants";
import TrayoLogo from "./TrayoLogo";

/** Top bar with the logo mark and the product name as a wordmark. */
export default class SiteHeader extends Component {
  /** Render the header bar over the hero. */
  render() {
    return (
      <header className="bg-persian-blue-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <TrayoLogo className="size-9 shrink-0" />
          <span className="font-display text-lg font-semibold tracking-tight">
            {IndexPageCopy.WORDMARK_START}
            <span className="text-persian-blue-300">
              {IndexPageCopy.WORDMARK_ACCENT}
            </span>
          </span>
        </div>
      </header>
    );
  }
}
