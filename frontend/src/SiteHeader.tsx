import { PagePaths, ProductName } from "./constants";
import LanguageSwitcher from "./LanguageSwitcher";
import LocalizedComponent from "./LocalizedComponent";
import TrayoLogo from "./TrayoLogo";

/** Top bar with the logo mark, the product name as a wordmark, the link to the demo and the language switcher. */
export default class SiteHeader extends LocalizedComponent {
  /** Render the header bar over the page; the link's negative margin keeps its touch area from making the header taller. */
  render() {
    return (
      <header className="bg-persian-blue-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <TrayoLogo className="size-9 shrink-0" />
          <span className="font-display text-lg font-semibold tracking-tight">
            {ProductName.WORDMARK_START}
            <span className="text-persian-blue-300">
              {ProductName.WORDMARK_ACCENT}
            </span>
          </span>
          <a
            href={PagePaths.DEMO}
            className="-my-1 ml-auto flex min-h-11 items-center rounded-xl bg-school-yellow px-3 font-display text-sm font-semibold whitespace-nowrap text-persian-blue-950 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5"
          >
            {this.copy.demoLink}
          </a>
          <LanguageSwitcher />
        </div>
      </header>
    );
  }
}
