import { Component, type ContextType } from "react";
import { CopyContext } from "./CopyContext";
import { TrayoLogoPalette as Palette } from "./constants";

/** The props of TrayoLogo: extra classes that size the logo. */
interface TrayoLogoProps {
  className?: string;
}

/** The Trayo logo: a dotted route from a yellow starting point to a house, on a round blue badge. */
export default class TrayoLogo extends Component<TrayoLogoProps> {
  static contextType = CopyContext;
  declare context: ContextType<typeof CopyContext>;

  /** Render the logo as an accessible image. */
  render() {
    return (
      <svg
        viewBox="0 0 64 64"
        role="img"
        aria-label={this.context.logoName}
        className={this.props.className}
      >
        <rect width="64" height="64" rx="32" fill={Palette.BRAND_BLUE} />
        <path d="M14 44 Q22 22 32 32 T50 20" stroke={Palette.WHITE} strokeWidth="4.5" strokeLinecap="round" fill="none" strokeDasharray="1 8" />
        <circle cx="14" cy="44" r="5" fill={Palette.SCHOOL_YELLOW} />
        <path d="M43 24 L50 17 L57 24 V32 H43Z" fill={Palette.WHITE} />
      </svg>
    );
  }
}
