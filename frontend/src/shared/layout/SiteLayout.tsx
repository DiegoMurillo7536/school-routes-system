import { Component } from "react";
import { Outlet } from "react-router";
import SiteFooter from "@/shared/layout/SiteFooter";
import SiteHeader from "@/shared/layout/SiteHeader";

/** What every page shares: the header above the page and the footer below it. It stays in place when the page changes. */
export default class SiteLayout extends Component {
  /** Render the header, the page for the current path and the footer. */
  render() {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <Outlet />
        <SiteFooter />
      </div>
    );
  }
}
