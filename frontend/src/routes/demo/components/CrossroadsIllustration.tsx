import { CompanyBusSign, SchoolNameSign } from "@/routes/demo/constants";
import Bus from "@/shared/drawings/Bus";
import Cloud from "@/shared/drawings/Cloud";
import School from "@/shared/drawings/School";
import Signpost from "@/shared/drawings/Signpost";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** Drawing of a street with a school on the left, a school bus on the right and a signpost between them that points to both. */
export default class CrossroadsIllustration extends LocalizedComponent {
  /** Render the sky, the sun, a cloud and the hills. */
  private renderLandscape() {
    return (
      <>
        <rect width="1104" height="440" fill={Palette.PALE_SKY_BLUE} />
        <circle cx="560" cy="72" r="34" fill={Palette.SUN_YELLOW} />
        <Cloud x={104} y={70} />
        <path d="M0 262 Q276 190 574 250 T1104 224 V360 H0Z" fill={Palette.FAR_HILL} />
        <path d="M0 310 Q309 270 629 304 T1104 286 V360 H0Z" fill={Palette.NEAR_HILL} />
      </>
    );
  }

  /** Render the road with its curb and lane marking. */
  private renderRoad() {
    return (
      <>
        <rect y="340" width="1104" height="100" fill={Palette.DARK_SLATE} />
        <rect y="340" width="1104" height="10" fill={Palette.LIGHT_SLATE} />
        <path d="M20 428 H1104" stroke={Palette.WHITE} strokeWidth="8" strokeDasharray="52 36" />
      </>
    );
  }

  /** Render the accessible drawing, back to front. */
  render() {
    const {
      crossroadsIllustrationName, crossroadsSigns, defaultCompanyName, defaultSchoolName,
    } = this.copy;
    return (
      <svg viewBox="0 0 1104 440" role="img" aria-label={crossroadsIllustrationName} className="block h-auto w-full">
        {this.renderLandscape()}
        {this.renderRoad()}
        <School x={244.8} y={343.6} scale={0.86} sign={defaultSchoolName} signFontSize={SchoolNameSign.MAX_FONT_SIZE} />
        <Signpost x={552} y={372} leftSign={crossroadsSigns.school} rightSign={crossroadsSigns.company} />
        <Bus x={868.8} y={394.2} scale={0.86} sign={defaultCompanyName} signFontSize={CompanyBusSign.MAX_FONT_SIZE} />
      </svg>
    );
  }
}
