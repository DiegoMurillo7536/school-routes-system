import { Component } from "react";
import AssistantSection from "@/routes/home/components/AssistantSection";
import AttendanceSection from "@/routes/home/components/AttendanceSection";
import ContactSection from "@/routes/home/components/ContactSection";
import Hero from "@/routes/home/components/Hero";
import ProcessSection from "@/routes/home/components/ProcessSection";

/**
 * Home page content, top to bottom:
 * - the hero, which introduces the system;
 * - the process section, which shows how the process works;
 * - the assistant section, which presents the AI assistant;
 * - the attendance section, which shows how attendance is recorded;
 * - the contact section, which tells how to contact the person who built the system.
 */
export default class HomePage extends Component {
  /** Render the home page sections inside the main landmark. */
  render() {
    return (
      <main className="flex-1">
        <Hero />
        <ProcessSection />
        <AssistantSection />
        <AttendanceSection />
        <ContactSection />
      </main>
    );
  }
}
