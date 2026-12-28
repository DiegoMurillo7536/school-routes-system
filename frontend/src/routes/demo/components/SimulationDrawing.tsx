import { Component, type ReactNode } from "react";
import { SimulationScene } from "@/routes/demo/constants";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";

/** What the drawing needs: its accessible name, the landscape between the sky and the road, and what is in front of the road. */
interface SimulationDrawingProps {
  name: string;
  landscape: ReactNode;
  children: ReactNode;
}

/** The drawing beside a simulation: a rounded frame of 560 by 520 with the sky behind and a road at the bottom. */
export default class SimulationDrawing extends Component<SimulationDrawingProps> {
  /** Render the road with its curb and lane marking. */
  private renderRoad() {
    return (
      <>
        <rect y="358" width="560" height="162" fill={Palette.DARK_SLATE} />
        <rect y="358" width="560" height="10" fill={Palette.LIGHT_SLATE} />
        <path d="M20 446 H560" stroke={Palette.WHITE} strokeWidth="8" strokeDasharray="52 36" />
      </>
    );
  }

  /** Render the accessible drawing, back to front, clipped to a rounded frame. */
  render() {
    const { name, landscape, children } = this.props;
    return (
      <svg viewBox="0 0 560 520" role="img" aria-label={name} className="block h-auto w-full">
        <defs>
          <clipPath id={SimulationScene.CLIP_ID}>
            <rect width="560" height="520" rx="28" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${SimulationScene.CLIP_ID})`}>
          <rect width="560" height="520" fill={Palette.PALE_SKY_BLUE} />
          {landscape}
          {this.renderRoad()}
          {children}
        </g>
      </svg>
    );
  }
}
