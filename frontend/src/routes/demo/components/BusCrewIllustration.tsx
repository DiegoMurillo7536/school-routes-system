import CrewMember from "@/routes/demo/components/CrewMember";
import {
  BusColorOptions,
  BusPlateSign,
  CompanyBusSign,
} from "@/routes/demo/constants";
import { type SavedBus } from "@/routes/demo/services/BusesApi";
import { PaintedName } from "@/routes/demo/utils/PaintedName";
import Bus from "@/shared/drawings/Bus";
import Cloud from "@/shared/drawings/Cloud";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";
import SafetyVest from "@/shared/drawings/SafetyVest";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the drawing needs: the company name to paint on the side of the bus, and the color, the plate and the crew of the bus. What is still empty is not shown. */
interface BusCrewIllustrationProps {
  companyName: string;
  bus: Pick<SavedBus, "color" | "plate" | "conductor" | "monitor">;
}

/** Wide drawing of a school bus on the road with the company name, shortened if it is long, on the white sign on its side, its plate between the wheels, and its monitor and its conductor at the windows, who say their names. */
export default class BusCrewIllustration extends LocalizedComponent<BusCrewIllustrationProps> {
  /** Render the sky, the sun, a cloud and the hills. */
  private renderLandscape() {
    return (
      <>
        <rect width="1104" height="390" fill={Palette.PALE_SKY_BLUE} />
        <circle cx="150" cy="74" r="38" fill={Palette.SUN_YELLOW} />
        <Cloud x={960} y={82} />
        <path d="M0 220 Q260 150 560 216 T1104 180 V370 H0Z" fill={Palette.FAR_HILL} />
        <path d="M0 276 Q300 232 620 272 T1104 250 V370 H0Z" fill={Palette.NEAR_HILL} />
      </>
    );
  }

  /** Render the road with its curb. */
  private renderRoad() {
    return (
      <>
        <rect y="328" width="1104" height="62" fill={Palette.DARK_SLATE} />
        <rect y="328" width="1104" height="10" fill={Palette.LIGHT_SLATE} />
      </>
    );
  }

  /** Render the bus of its color, with the company name and, once it has one, its plate in capital letters. */
  private renderBus(companyName: PaintedName) {
    const { color, plate } = this.props.bus;
    const paintedPlate = new PaintedName(plate.toUpperCase(), "", BusPlateSign);
    return (
      <Bus
        x={552} y={354} paint={BusColorOptions.PAINTS[color]}
        sign={companyName.text} signFontSize={companyName.fontSize}
        plate={paintedPlate.text ? { text: paintedPlate.text, fontSize: paintedPlate.fontSize } : undefined}
      />
    );
  }

  /** Render the monitor at the last side window and the conductor behind the windshield. Their bubbles stay in the middle of the drawing, which phones do not crop. */
  private renderCrew() {
    const { conductor, monitor } = this.props.bus;
    const { busSteps } = this.copy;
    return (
      <>
        <CrewMember
          windowX={621} bubbleX={368} tail={{ fromX: 166, toX: 188, tip: [236, 96] }}
          role={busSteps.monitor} name={monitor.name}
          look={{
            skinColor: Palette.MEDIUM_SKIN, hairColor: Palette.DARK_BROWN_HAIR, shirtColor: Palette.PURPLE_SHIRT, trousersColor: Palette.NAVY,
            hairStyle: "bun", wearing: <SafetyVest />,
          }}
        />
        <CrewMember
          windowX={700} bubbleX={584} tail={{ fromX: 106, toX: 126, tip: [116, 96] }}
          role={busSteps.conductor} name={conductor.name}
          look={{
            skinColor: Palette.TAN_SKIN, hairColor: Palette.BLACK_HAIR, shirtColor: Palette.BRAND_BLUE, trousersColor: Palette.NAVY,
          }}
        />
      </>
    );
  }

  /** Render the accessible drawing in a rounded frame as wide as its place. On narrow screens it keeps its height and crops its sides, so that the bus in the middle stays large enough to read. */
  render() {
    const paintedName = new PaintedName(
      this.props.companyName,
      this.copy.defaultCompanyName,
      CompanyBusSign,
    );
    return (
      <svg viewBox="0 0 1104 390" preserveAspectRatio="xMidYMid slice" role="img" aria-label={this.copy.companyBusName(paintedName.text)} className="block h-[clamp(230px,34vw,390px)] w-full rounded-panel">
        {this.renderLandscape()}
        {this.renderRoad()}
        {this.renderBus(paintedName)}
        {this.renderCrew()}
      </svg>
    );
  }
}
