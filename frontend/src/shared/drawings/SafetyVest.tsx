import { Component } from "react";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";

/** An orange safety vest with a reflective stripe, for the `wearing` option of an adult Person, in the units of the adult. */
export default class SafetyVest extends Component {
  /** Render the vest, then its stripe. */
  render() {
    return (
      <>
        <rect x="-9" y="-46" width="18" height="28" rx="8" fill={Palette.SAFETY_VEST} />
        <rect x="-9" y="-34" width="18" height="3" fill={Palette.VEST_STRIPE} />
      </>
    );
  }
}
