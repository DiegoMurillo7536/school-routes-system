import { BusColorOptions, CompanyBusSign } from "@/routes/demo/constants";
import { type SavedBus } from "@/routes/demo/services/BusesApi";
import { PaintedName } from "@/routes/demo/utils/PaintedName";
import Bus from "@/shared/drawings/Bus";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the card needs: the saved bus and the name of its company, to paint it on the drawing. */
interface BusCardProps {
  bus: SavedBus;
  companyName: string;
}

/** One bus in the list of the buses of a company. */
export default class BusCard extends LocalizedComponent<BusCardProps> {
  /** Render a small bus of its color with the company name, hidden from assistive technology because the page already says it. */
  private renderDrawing() {
    const { bus, companyName } = this.props;
    const paintedName = new PaintedName(
      companyName,
      this.copy.defaultCompanyName,
      CompanyBusSign,
    );
    return (
      <svg viewBox="0 0 512 284" width="128" height="71" aria-hidden="true" className="shrink-0">
        <Bus x={252} y={268} paint={BusColorOptions.PAINTS[bus.color]} sign={paintedName.text} signFontSize={paintedName.fontSize} />
      </svg>
    );
  }

  /** Render the list item with the drawing beside the plate, the model, the color and the names of the conductor and the monitor. */
  render() {
    const { plate, model, color, conductor, monitor } = this.props.bus;
    const { busColorLabel, busColors, busSteps } = this.copy;
    return (
      <li className="flex flex-wrap items-center gap-4 rounded-card border-[1.5px] border-slate-300 px-4 py-3.5">
        {this.renderDrawing()}
        <div className="min-w-0 flex-[1_1_220px] text-base leading-normal wrap-anywhere text-slate-600">
          <h2 className="text-lg font-semibold text-brand-950">{plate}</h2>
          <p>{model}</p>
          <p>{`${busColorLabel}: ${busColors[color]}`}</p>
          <p>{`${busSteps.conductor}: ${conductor.name}`}</p>
          <p>{`${busSteps.monitor}: ${monitor.name}`}</p>
        </div>
      </li>
    );
  }
}
