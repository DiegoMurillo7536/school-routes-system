import { Component, type ReactNode } from "react";
import { BrowserLanguage } from "@/shared/language/BrowserLanguage";
import { type Language } from "@/shared/constants";
import { LanguageContext } from "@/shared/language/LanguageContext";
import { SavedLanguage } from "@/shared/language/SavedLanguage";
import { Translations } from "@/shared/language/translationConstants";

/** The props of LanguageProvider: the part of the page that depends on the language. */
interface LanguageProviderProps {
  children: ReactNode;
}

/** The state of LanguageProvider: the language the page is shown in. */
interface LanguageProviderState {
  language: Language;
}

/** Holds the language the page is shown in and gives it, its copy and the way to change it to the components inside. */
export default class LanguageProvider extends Component<
  LanguageProviderProps,
  LanguageProviderState
> {
  state: LanguageProviderState = {
    language: SavedLanguage.read() ?? BrowserLanguage.preferred(),
  };

  /** Declare the page's language once the page is first shown. */
  componentDidMount() {
    this.declareLanguage();
  }

  /** Declare the page's language again after it changes. */
  componentDidUpdate() {
    this.declareLanguage();
  }

  /** Make the page's lang attribute match the language being shown. */
  private declareLanguage() {
    document.documentElement.lang = this.state.language;
  }

  /** Show the page in the language the visitor chose and save it for their next visit. */
  private readonly chooseLanguage = (language: Language) => {
    SavedLanguage.save(language);
    this.setState({ language });
  };

  /** Render the children with access to the language, its copy and the way to change it. */
  render() {
    const { language } = this.state;
    return (
      <LanguageContext
        value={{
          language,
          copy: Translations.BY_LANGUAGE[language],
          chooseLanguage: this.chooseLanguage,
        }}
      >
        {this.props.children}
      </LanguageContext>
    );
  }
}
