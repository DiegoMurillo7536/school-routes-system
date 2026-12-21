import { Component } from "react";
import AssistantSection from "./AssistantSection";
import AttendanceSection from "./AttendanceSection";
import ContactSection from "./ContactSection";
import Hero from "./Hero";
import LanguageProvider from "./LanguageProvider";
import ProcessSection from "./ProcessSection";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/**
 * Index page: a landing page with these sections, top to bottom:
 * - the hero, which introduces the system;
 * - the process section, which shows how the process works;
 * - the assistant section, which presents the AI assistant;
 * - the attendance section, which shows how attendance is recorded;
 * - the contact section, which tells how to contact the person who built the system.
 */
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
