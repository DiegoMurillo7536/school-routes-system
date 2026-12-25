import SimulationDrawing from "@/routes/demo/components/SimulationDrawing";
import { SchoolBusRow, SchoolNameSign } from "@/routes/demo/constants";
import { PaintedName } from "@/routes/demo/utils/PaintedName";
import Bus from "@/shared/drawings/Bus";
import Cloud from "@/shared/drawings/Cloud";
import School from "@/shared/drawings/School";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the drawing needs: the name of the school for its sign and how many companies work with it. */
interface SchoolIllustrationProps {
  schoolName: string;
  companyCount: number;
}

/** Drawing of a school with its name, shortened if it is long, on its sign, and a row with a bus for each of its companies on the road in front of it. */
export default class SchoolIllustration extends LocalizedComponent<SchoolIllustrationProps> {
  /** Render the sky, the sun, a cloud and the hills. */
  private renderLandscape() {
    return (
      <>
        <rect width="560" height="520" fill={Palette.PALE_SKY_BLUE} />
        <circle cx="462" cy="72" r="34" fill={Palette.SUN_YELLOW} />
        <Cloud x={104} y={70} />
        <path d="M0 262 Q140 190 291 250 T560 224 V378 H0Z" fill={Palette.FAR_HILL} />
        <path d="M0 310 Q157 270 319 304 T560 286 V378 H0Z" fill={Palette.NEAR_HILL} />
      </>
    );
  }

  /** Render the buses in a centered row, smaller when there are too many to fit at their largest size. */
  private renderBuses() {
    const count = Math.min(this.props.companyCount, SchoolBusRow.MAX_BUSES);
    const busWidth = Math.min(
      SchoolBusRow.MAX_BUS_WIDTH,
      (SchoolBusRow.MAX_WIDTH - (count - 1) * SchoolBusRow.GAP) / count,
    );
    const step = busWidth + SchoolBusRow.GAP;
    const firstX = SchoolBusRow.CENTER_X - ((count - 1) * step) / 2;
    return Array.from({ length: count }, (_, index) => (
      <Bus key={index} x={firstX + index * step} y={SchoolBusRow.GROUND_Y} scale={busWidth / SchoolBusRow.FULL_BUS_WIDTH} sign={this.copy.busSign} signFontSize={40} />
    ));
  }

  /** Render the drawing with the school at the edge of the road and the buses on it. */
  render() {
    const paintedName = new PaintedName(
      this.props.schoolName,
      this.copy.defaultSchoolName,
      SchoolNameSign,
    );
    return (
      <SimulationDrawing name={this.copy.schoolIllustrationName(paintedName.text)} landscape={this.renderLandscape()}>
        <School x={280} y={360} sign={paintedName.text} signFontSize={paintedName.fontSize} />
        {this.renderBuses()}
      </SimulationDrawing>
    );
  }
}
