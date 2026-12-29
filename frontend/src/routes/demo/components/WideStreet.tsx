import { Component, type ReactNode } from "react";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";

/** What the scene needs: what is in the sky, behind the hills. */
interface WideStreetProps {
  children: ReactNode;
}

/** The background of a wide drawing of 1104 by 390: the sky, the hills and a road at the bottom. */
export default class WideStreet extends Component<WideStreetProps> {
  /** Render the scene, back to front, ending with the road and its curb. */
  render() {
    return (
      <>
        <rect width="1104" height="390" fill={Palette.PALE_SKY_BLUE} />
        {this.props.children}
        <path d="M0 220 Q260 150 560 216 T1104 180 V370 H0Z" fill={Palette.FAR_HILL} />
        <path d="M0 276 Q300 232 620 272 T1104 250 V370 H0Z" fill={Palette.NEAR_HILL} />
        <rect y="328" width="1104" height="62" fill={Palette.DARK_SLATE} />
        <rect y="328" width="1104" height="10" fill={Palette.LIGHT_SLATE} />
      </>
    );
  }
}
