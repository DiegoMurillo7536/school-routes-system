import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** Small, muted footer with the product name. */
export default class SiteFooter extends LocalizedComponent {
  /** Render the footer note below the page content. */
  render() {
    return (
      <footer className="border-t border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-slate-500 sm:px-6">
          {this.copy.footerNote}
        </div>
      </footer>
    );
  }
}
