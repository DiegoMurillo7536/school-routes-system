import { Component } from "react";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { PagePaths } from "@/shared/constants";
import CompanySimulation from "@/routes/demo/components/CompanySimulation";
import DemoPage from "@/routes/demo/DemoPage";
import SchoolSimulation from "@/routes/demo/components/SchoolSimulation";
import HomePage from "@/routes/home/HomePage";
import LanguageProvider from "@/shared/language/LanguageProvider";
import SiteLayout from "@/shared/layout/SiteLayout";
import { HistoryEntryKey } from "@/shared/navigation/HistoryEntryKey";

/** The site in the visitor's language. The demo path shows the page to choose what to simulate, the school and route company paths show the simulation of each, and every other path shows the home page. */
export default class App extends Component {
  /** Shows the page for the current path and changes it without loading the site again. It belongs to this App because it reads the path when it is created and listens to the browser until it is disposed. */
  private readonly router: ReturnType<typeof createBrowserRouter>;

  /** Create the router, once the open page has its own key in the browser history. */
  constructor(props: object) {
    super(props);
    HistoryEntryKey.ensure();
    this.router = createBrowserRouter([
      {
        Component: SiteLayout,
        children: [
          { path: PagePaths.DEMO, Component: DemoPage },
          { path: PagePaths.DEMO_SCHOOL, Component: SchoolSimulation },
          { path: PagePaths.DEMO_COMPANY, Component: CompanySimulation },
          { path: PagePaths.ANY_OTHER, Component: HomePage },
        ],
      },
    ]);
  }

  /** Stop listening to the browser when the site is removed. */
  componentWillUnmount() {
    this.router.dispose();
  }

  /** Render the page for the current path in the visitor's language. */
  render() {
    return (
      <LanguageProvider>
        <RouterProvider router={this.router} />
      </LanguageProvider>
    );
  }
}
