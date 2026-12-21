import { LanguageOptions, type Language } from "./constants";
import LocalizedComponent from "./LocalizedComponent";

/** The props of LanguageSwitcher: the language being shown and what to do when the visitor chooses one. */
export interface LanguageSwitcherProps {
  language: Language;
  onChoose: (language: Language) => void;
}

/** A named group with one button per language, separated by a thin line, with the language being shown underlined. */
export default class LanguageSwitcher extends LocalizedComponent<LanguageSwitcherProps> {
  /** Render the buttons in order; the negative margins keep their touch area from making the header taller. */
  render() {
    const { language: current, onChoose } = this.props;
    return (
      <div
        role="group"
        aria-label={this.context.languageSwitcherName}
        className="-my-1 -mr-3 ml-auto flex shrink-0"
      >
        {LanguageOptions.IN_ORDER.map(({ language, label, name }) => (
          <button
            key={language}
            type="button"
            lang={language}
            aria-label={name}
            aria-pressed={language === current}
            onClick={() => onChoose(language)}
            className="relative flex size-11 cursor-pointer items-center justify-center rounded-md text-sm font-semibold text-persian-blue-300 decoration-2 underline-offset-[6px] not-first:before:absolute not-first:before:left-0 not-first:before:h-4 not-first:before:w-px not-first:before:bg-persian-blue-400 hover:text-white focus-visible:outline-2 focus-visible:outline-white aria-pressed:text-white aria-pressed:underline"
          >
            {label}
          </button>
        ))}
      </div>
    );
  }
}
