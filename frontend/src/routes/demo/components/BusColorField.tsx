import RadioCard from "@/routes/demo/components/RadioCard";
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
            <RadioCard
              key={color}
              name="color"
              value={color}
              checked={color === chosenColor}
              onChange={() => onChoose(color)}
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: BusColorOptions.PAINTS[color].body }}
                className="size-5 rounded-full border border-slate-500"
              />
              {busColors[color]}
            </RadioCard>
          ))}
        </div>
      </fieldset>
    );
  }
}
