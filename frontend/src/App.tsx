import { Component } from "react";
import CurrentPage from "./CurrentPage";
import LanguageProvider from "./LanguageProvider";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/** The site: the header, the page that matches the current path and the footer, all in the visitor's language. */
export default class App extends Component {
  /** Render the header, the current page and the footer in the visitor's language. */
  render() {
    return (
      <LanguageProvider>
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <CurrentPage />
          <SiteFooter />
        </div>
      </LanguageProvider>
    );
  }
}
