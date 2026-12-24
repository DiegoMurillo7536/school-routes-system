import { Link } from "react-router";
import { PagePaths, ProductName } from "@/shared/constants";
import LanguageSwitcher from "@/shared/language/LanguageSwitcher";
import LocalizedComponent from "@/shared/language/LocalizedComponent";
import TrayoLogo from "@/shared/layout/TrayoLogo";

/** Top bar with the logo mark and the product name as a wordmark, which together link to the home page, the link to the demo and the language switcher. */
export default class SiteHeader extends LocalizedComponent {
  /** Render the header bar over the page; the negative margins of the links keep their touch areas from making the header taller. */
  render() {
    return (
      <header className="bg-persian-blue-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <Link
            to={PagePaths.HOME}
            className="-my-1 flex min-h-11 shrink-0 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <TrayoLogo className="size-9 shrink-0" />
            <span className="font-display text-lg font-semibold tracking-tight">
              {ProductName.WORDMARK_START}
              <span className="text-persian-blue-300">
                {ProductName.WORDMARK_ACCENT}
              </span>
            </span>
          </Link>
          <Link
            to={PagePaths.DEMO}
            className="-my-1 ml-auto flex min-h-11 items-center rounded-xl bg-school-yellow px-3 font-display text-sm font-semibold whitespace-nowrap text-persian-blue-950 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5"
          >
            {this.copy.demoLink}
          </Link>
          <LanguageSwitcher />
        </div>
      </header>
    );
  }
}
