import { Component } from "react";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";

/** A white name badge on the chest, for the `wearing` option of an adult Person, in the units of the adult. */
export default class Badge extends Component {
  /** Render the badge. */
  render() {
    return <rect x="-3" y="-43" width="6" height="8" rx="1.5" fill={Palette.WHITE} />;
  }
}
