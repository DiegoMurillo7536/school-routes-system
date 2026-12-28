import { BusColorOptions } from "@/routes/demo/constants";
import { type BusColor } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the group needs: the chosen color and whom to tell when the visitor chooses another one. */
interface BusColorFieldProps {
  chosenColor: BusColor;
  onChoose: (color: BusColor) => void;
}

/** The group of radios to choose the color of a bus. */
export default class BusColorField extends LocalizedComponent<BusColorFieldProps> {
  /** Render a radio for each color, with a swatch of it hidden from assistive technology before its name. */
  render() {
    const { chosenColor, onChoose } = this.props;
    const { busColorLabel, busColors } = this.copy;
    return (
      <fieldset>
        <legend className="text-base font-semibold">{busColorLabel}</legend>
        <div className="mt-1.5 flex flex-wrap gap-2.5">
          {BusColorOptions.IN_ORDER.map((color) => (
            <label
              key={color}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-control border-[1.5px] border-slate-500 bg-white px-3.5 text-base font-medium has-checked:border-brand-600 has-checked:bg-brand-50 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600"
            >
              <input
                type="radio"
                name="color"
                value={color}
                checked={color === chosenColor}
                onChange={() => onChoose(color)}
                className="size-5 cursor-pointer accent-brand-600 outline-none"
              />
              <span
                aria-hidden="true"
                style={{ backgroundColor: BusColorOptions.PAINTS[color].body }}
                className="size-5 rounded-full border border-slate-500"
              />
              {busColors[color]}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
}
