import { Component } from "react";
import { Link, type LinkProps } from "react-router";
import { PrimaryLook } from "@/routes/demo/constants";

/** What the link takes: everything a router link does, except its look. */
type PrimaryLinkProps = Omit<LinkProps, "className">;

/** The link to another page that looks like the primary button. In a row, it is as wide as its text. */
export default class PrimaryLink extends Component<PrimaryLinkProps> {
  /** Render a router link with the primary look. */
  render() {
    return (
      <Link
        {...this.props}
        className={`flex min-h-12 items-center ${PrimaryLook.CLASSES}`}
      />
    );
  }
}
