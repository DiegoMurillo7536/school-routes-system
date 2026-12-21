import { Component } from "react";
import AssistantSection from "./AssistantSection";
import AttendanceSection from "./AttendanceSection";
import ContactSection from "./ContactSection";
import Hero from "./Hero";
import LanguageProvider from "./LanguageProvider";
import ProcessSection from "./ProcessSection";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/** Index page: a landing page that introduces the system, how its process works, its AI assistant, how attendance is recorded and how to contact its builder. */
export default class App extends Component {
  /** Render the header, the hero, the process section, the assistant section, the attendance section, the contact section and the footer in the visitor's language. */
  render() {
    return (
      <LanguageProvider>
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">
            <Hero />
            <ProcessSection />
            <AssistantSection />
            <AttendanceSection />
            <ContactSection />
          </main>
          <SiteFooter />
        </div>
      </LanguageProvider>
    );
  }
}
