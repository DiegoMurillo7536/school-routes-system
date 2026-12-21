import { Component } from "react";
import AssistantSection from "./AssistantSection";
import { LanguageOptions, type Language } from "./constants";
import { CopyContext } from "./CopyContext";
import Hero from "./Hero";
import ProcessSection from "./ProcessSection";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import { Translations } from "./translationConstants";

/** The state of App: the language the page is shown in. */
interface AppState {
  language: Language;
}

/** Index page: a landing page that introduces the system, how its process works and its AI assistant. */
export default class App extends Component<object, AppState> {
  state: AppState = { language: LanguageOptions.DEFAULT };

  /** Show the page in the given language and declare it as the page's language. */
  private readonly chooseLanguage = (language: Language) => {
    document.documentElement.lang = language;
    this.setState({ language });
  };

  /** Render the header, the hero, the process section, the assistant section and the footer in the chosen language. */
  render() {
    const { language } = this.state;
    return (
      <CopyContext value={Translations.BY_LANGUAGE[language]}>
        <div className="flex min-h-screen flex-col">
          <SiteHeader language={language} onChoose={this.chooseLanguage} />
          <main className="flex-1">
            <Hero />
            <ProcessSection />
            <AssistantSection />
          </main>
          <SiteFooter />
        </div>
      </CopyContext>
    );
  }
}
