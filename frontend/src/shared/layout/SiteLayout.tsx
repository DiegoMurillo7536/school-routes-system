import { Component } from "react";
import { Outlet, ScrollRestoration } from "react-router";
import SiteFooter from "@/shared/layout/SiteFooter";
import SiteHeader from "@/shared/layout/SiteHeader";
import RoutedPageTitleFocus from "@/shared/navigation/RoutedPageTitleFocus";

/** What every page shares: the header above the page and the footer below it. It stays in place when the page changes. A page opened from a link starts at the top, and going back or forward returns to where the visitor was. In both cases the focus moves to the title of the page. */
export default class SiteLayout extends Component {
  /** Render the header, the page for the current path and the footer. */
  render() {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <Outlet />
        <SiteFooter />
        <ScrollRestoration />
        <RoutedPageTitleFocus />
      </div>
    );
  }
}
