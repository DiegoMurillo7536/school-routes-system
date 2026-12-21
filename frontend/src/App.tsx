import { Component } from "react";
import AssistantSection from "./AssistantSection";
import Hero from "./Hero";
import LanguageProvider from "./LanguageProvider";
import ProcessSection from "./ProcessSection";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/** Index page: a landing page that introduces the system, how its process works and its AI assistant. */
export default class App extends Component {
  /** Render the header, the hero, the process section, the assistant section and the footer in the visitor's language. */
  render() {
    return (
      <LanguageProvider>
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">
            <Hero />
            <ProcessSection />
            <AssistantSection />
          </main>
          <SiteFooter />
        </div>
      </LanguageProvider>
    );
  }
}
