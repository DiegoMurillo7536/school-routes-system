import { Component, type ContextType } from "react";
import { CopyContext } from "./CopyContext";

/** Small, muted footer with the product name. */
export default class SiteFooter extends Component {
  static contextType = CopyContext;
  declare context: ContextType<typeof CopyContext>;

  /** Render the footer note below the page content. */
  render() {
    return (
      <footer className="border-t border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-slate-500 sm:px-6">
          {this.context.footerNote}
        </div>
      </footer>
    );
  }
}
