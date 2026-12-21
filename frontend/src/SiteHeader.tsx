import { Component } from "react";
import { ProductName } from "./constants";
import LanguageSwitcher, {
  type LanguageSwitcherProps,
} from "./LanguageSwitcher";
import TrayoLogo from "./TrayoLogo";

/** Top bar with the logo mark, the product name as a wordmark and the language switcher. */
export default class SiteHeader extends Component<LanguageSwitcherProps> {
  /** Render the header bar over the hero. */
  render() {
    const { language, onChoose } = this.props;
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
          <LanguageSwitcher language={language} onChoose={onChoose} />
        </div>
      </header>
    );
  }
}
