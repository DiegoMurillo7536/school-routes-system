import { Component } from "react";
import { CompanyCardLook } from "@/routes/demo/constants";
import { type LocatedCompany } from "@/routes/demo/services/CompaniesApi";

/** What the card needs: the company it shows, whether it is marked and whom to tell when the visitor marks or unmarks it. */
interface CompanyCheckCardProps {
  company: LocatedCompany;
  marked: boolean;
  onToggle: (company: LocatedCompany) => void;
}

/** A checkbox card that offers one registered company to work with the school. */
export default class CompanyCheckCard extends Component<CompanyCheckCardProps> {
  /** Render the checkbox on the left of the company's name and address, with the whole card as its label. */
  render() {
    const { company, marked, onToggle } = this.props;
    const { name, address } = company;
    return (
      <label
        className={`flex min-h-15 cursor-pointer items-center gap-3 px-3.5 py-2 ${CompanyCardLook.CLASSES}`}
      >
        <input
          type="checkbox"
          checked={marked}
          onChange={() => onToggle(company)}
          className="size-5 shrink-0 cursor-pointer accent-brand-600 outline-none"
        />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="font-display text-base leading-snug font-semibold text-brand-950">
            {name}
          </span>{" "}
          <span>{address}</span>
        </span>
      </label>
    );
  }
}
