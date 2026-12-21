import { Component } from "react";
import Hero from "./Hero";
import ProcessSection from "./ProcessSection";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/** Index page: a landing page that introduces the system and shows how its process works. */
export default class App extends Component {
  /** Render the header, the hero, the process section and the footer. */
  render() {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">
          <Hero />
          <ProcessSection />
        </main>
        <SiteFooter />
      </div>
    );
  }
}
