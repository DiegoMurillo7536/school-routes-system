import {
  BusColorOptions,
  BusPlateSign,
  CompanyBusSign,
} from "@/routes/demo/constants";
import { PaintedName } from "@/routes/demo/utils/PaintedName";
import { type BusColor } from "@/shared/constants";
import Bus from "@/shared/drawings/Bus";
import { type PlacementProps } from "@/shared/drawings/PlacedPiece";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the bus needs: its place, the name of its company, its color and, optionally, its plate, which is not drawn while it is empty. */
interface CompanyBusProps extends PlacementProps {
  companyName: string;
  color: BusColor;
  plate?: string;
}

/** A bus of a company, to place in any scene as a Bus, with the company name, shortened if it is long, on its sign. */
export default class CompanyBus extends LocalizedComponent<CompanyBusProps> {
  /** Render the bus of its color, with its plate in capital letters. */
  render() {
    const { x, y, scale, companyName, color, plate = "" } = this.props;
    const name = new PaintedName(
      companyName,
      this.copy.defaultCompanyName,
      CompanyBusSign,
    );
    const paintedPlate = new PaintedName(plate.toUpperCase(), "", BusPlateSign);
    return (
      <Bus
        x={x} y={y} scale={scale} paint={BusColorOptions.PAINTS[color]}
        sign={name.text} signFontSize={name.fontSize}
        plate={paintedPlate.text ? { text: paintedPlate.text, fontSize: paintedPlate.fontSize } : undefined}
      />
    );
  }
}
