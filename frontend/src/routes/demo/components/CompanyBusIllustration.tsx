import SimulationDrawing from "@/routes/demo/components/SimulationDrawing";
import { CompanyBusSign } from "@/routes/demo/constants";
import Bus from "@/shared/drawings/Bus";
import Cloud from "@/shared/drawings/Cloud";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";
import { PaintedName } from "@/routes/demo/utils/PaintedName";

/** What the bus needs: the company name to paint on its side. */
interface CompanyBusIllustrationProps {
  companyName: string;
}

/** Drawing of a school bus on the road with the company name, shortened if it is long, on the white sign on its side. */
export default class CompanyBusIllustration extends LocalizedComponent<CompanyBusIllustrationProps> {
  /** Render the sky, the sun, a cloud and the hills. */
  private renderLandscape() {
    return (
      <>
        <rect width="560" height="520" fill={Palette.PALE_SKY_BLUE} />
        <circle cx="462" cy="82" r="38" fill={Palette.SUN_YELLOW} />
        <Cloud x={120} y={76} />
        <path d="M0 262 Q140 196 290 250 T560 220 V400 H0Z" fill={Palette.FAR_HILL} />
        <path d="M0 310 Q160 270 320 304 T560 286 V400 H0Z" fill={Palette.NEAR_HILL} />
      </>
    );
  }

  /** Render the drawing with the bus on its road. */
  render() {
    const paintedName = new PaintedName(
      this.props.companyName,
      this.copy.defaultCompanyName,
      CompanyBusSign,
    );
    return (
      <SimulationDrawing name={this.copy.companyBusName(paintedName.text)} landscape={this.renderLandscape()}>
        <Bus x={280} y={384} sign={paintedName.text} signFontSize={paintedName.fontSize} />
      </SimulationDrawing>
    );
  }
}
