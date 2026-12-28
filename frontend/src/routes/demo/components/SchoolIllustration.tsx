import SimulationDrawing from "@/routes/demo/components/SimulationDrawing";
import { CompanyBusSign, SchoolBusRow, SchoolNameSign } from "@/routes/demo/constants";
import { PaintedName } from "@/routes/demo/utils/PaintedName";
import Bus from "@/shared/drawings/Bus";
import Cloud from "@/shared/drawings/Cloud";
import School from "@/shared/drawings/School";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the drawing needs: the name of the school for its sign and the names of the companies that work with it, in the order of their buses. */
interface SchoolIllustrationProps {
  schoolName: string;
  companyNames: readonly string[];
}

/** Drawing of a school with its name, shortened if it is long, on its sign, and a row with a bus for each of its companies, with the company's name, shortened if it is long, on it, on the road in front of it. */
export default class SchoolIllustration extends LocalizedComponent<SchoolIllustrationProps> {
  /** Render the sun, a cloud and the hills. */
  private renderLandscape() {
    return (
      <>
        <circle cx="462" cy="72" r="34" fill={Palette.SUN_YELLOW} />
        <Cloud x={104} y={70} />
        <path d="M0 262 Q140 190 291 250 T560 224 V378 H0Z" fill={Palette.FAR_HILL} />
        <path d="M0 310 Q157 270 319 304 T560 286 V378 H0Z" fill={Palette.NEAR_HILL} />
      </>
    );
  }

  /** Render the buses of the first companies, as many as the row can have, in a centered row, smaller when there are too many to fit at their largest size, each with the name of its company painted to fit its sign. */
  private renderBuses() {
    const paintedNames = this.props.companyNames
      .slice(0, SchoolBusRow.MAX_BUSES)
      .map((name) => new PaintedName(name, this.copy.defaultCompanyName, CompanyBusSign));
    const count = paintedNames.length;
    const step = Math.min(SchoolBusRow.MAX_STEP, SchoolBusRow.WIDTH / count);
    const firstX = SchoolBusRow.CENTER_X - ((count - 1) * step) / 2;
    const scale = (step - SchoolBusRow.GAP) / SchoolBusRow.FULL_BUS_WIDTH;
    return paintedNames.map((paintedName, index) => (
      <Bus key={index} x={firstX + index * step} y={SchoolBusRow.GROUND_Y} scale={scale} sign={paintedName.text} signFontSize={paintedName.fontSize} />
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
