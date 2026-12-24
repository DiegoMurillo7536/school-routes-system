import { Component } from "react";
import { PagePaths } from "./shared/constants";
import DemoPage from "./routes/demo/DemoPage";
import HomePage from "./routes/home/HomePage";
import LanguageProvider from "./shared/language/LanguageProvider";
import SiteFooter from "./shared/layout/SiteFooter";
import SiteHeader from "./shared/layout/SiteHeader";

/** The site: the header, the page for the current path and the footer, all in the visitor's language. The demo path shows the demo page, and every other path shows the home page. */
export default class App extends Component {
  /** Render the header, the page for the current path and the footer in the visitor's language. */
  render() {
    const isDemo = window.location.pathname === PagePaths.DEMO;
    return (
      <LanguageProvider>
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          {isDemo ? <DemoPage /> : <HomePage />}
          <SiteFooter />
        </div>
      </LanguageProvider>
    );
  }
}
