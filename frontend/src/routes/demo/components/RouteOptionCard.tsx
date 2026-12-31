import { Component, type ReactNode } from "react";
import { CompanyCardLook } from "@/routes/demo/constants";
import { type StudentRouteField } from "@/shared/constants";

/** What the card needs: the field it is an option of, whether it is the first one, which gets the focus of the field, the id and the name of what it offers, whether it is chosen, what to do when the visitor chooses it and, optionally, a detail below the name and a picture on the right. */
interface RouteOptionCardProps {
  field: StudentRouteField;
  first: boolean;
  optionId: number;
  name: string;
  chosen: boolean;
  onChoose: () => void;
  detail?: string;
  picture?: ReactNode;
}

/** A radio card that offers one school or one bus for a student. */
export default class RouteOptionCard extends Component<RouteOptionCardProps> {
  /** Render the radio, the name with its detail and the picture, with the whole card as the label. */
  render() {
    const { field, first, optionId, name, chosen, onChoose, detail, picture } =
      this.props;
    return (
      <label
        className={`flex min-h-15 cursor-pointer items-center gap-3 px-3.5 py-2 ${CompanyCardLook.CLASSES}`}
      >
        <input
          id={first ? field : undefined}
          type="radio"
          name={field}
          value={optionId}
          checked={chosen}
          onChange={onChoose}
          className="size-5 shrink-0 cursor-pointer accent-brand-600 outline-none"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-display text-base leading-snug font-semibold text-brand-950">
            {name}
          </span>
          {detail !== undefined && <span> {detail}</span>}
        </span>
        {picture}
      </label>
    );
  }
}
