import { Component } from "react";
import AssistantSection from "./AssistantSection";
import { BrowserLanguage } from "./BrowserLanguage";
import { type Language } from "./constants";
import { CopyContext } from "./CopyContext";
import Hero from "./Hero";
import ProcessSection from "./ProcessSection";
import { SavedLanguage } from "./SavedLanguage";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import { Translations } from "./translationConstants";

/** The state of App: the language the page is shown in. */
interface AppState {
  language: Language;
}

/** Index page: a landing page that introduces the system, how its process works and its AI assistant. */
export default class App extends Component<object, AppState> {
  state: AppState = {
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
