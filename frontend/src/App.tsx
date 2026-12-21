import { Component } from "react";
import HomePage from "./HomePage";
import LanguageProvider from "./LanguageProvider";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/** The site: the header, the home page and the footer, all in the visitor's language. Every path shows the home page. */
export default class App extends Component {
  /** Render the header, the home page and the footer in the visitor's language. */
  render() {
    return (
      <LanguageProvider>
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <HomePage />
          <SiteFooter />
        </div>
      </LanguageProvider>
    );
  }
}
