import { Component } from "react";
import { type ListedCompany } from "./CompaniesApi";

/** What the card needs: the company it shows. */
interface CompanyCardProps {
  company: ListedCompany;
}

/** A radio card that offers one registered company, with the details that tell it apart. */
export default class CompanyCard extends Component<CompanyCardProps> {
  /** Render the radio on the left of the company's name, its address and its administrator, with the whole card as its label. */
  render() {
    const { id, name, address, administrator } = this.props.company;
    return (
      <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1 rounded-[14px] border-[1.5px] border-slate-300 bg-white p-4 text-sm wrap-anywhere text-slate-600 has-checked:border-persian-blue-600 has-checked:bg-persian-blue-50 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-persian-blue-400">
        <input
          type="radio"
          name="company"
          value={id}
          className="mt-0.5 size-5 cursor-pointer accent-persian-blue-600 outline-none"
        />
        <span className="font-display text-[17px] leading-snug font-semibold text-persian-blue-950">
          {name}
        </span>
        <span className="col-start-2">{address}</span>
        <span className="col-start-2">
          {`${administrator.name}, ${administrator.role}`}
        </span>
      </label>
    );
  }
}
