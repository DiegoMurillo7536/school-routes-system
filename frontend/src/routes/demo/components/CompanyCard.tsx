import { type ListedCompany } from "@/routes/demo/services/CompaniesApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";
import { RegistrationDate } from "@/routes/demo/utils/RegistrationDate";

/** What the card needs: the company it shows, whether it is the chosen one and whom to tell when the visitor chooses it. */
interface CompanyCardProps {
  company: ListedCompany;
  chosen: boolean;
  onChoose: (company: ListedCompany) => void;
}

/** A radio card that offers one registered company, with the details that tell it apart. */
export default class CompanyCard extends LocalizedComponent<CompanyCardProps> {
  /** Render the radio on the left of the company's name and registration date, its address and its administrator, with the whole card as its label. */
  render() {
    const { company, chosen, onChoose } = this.props;
    const { id, name, address, created_at, administrator } = company;
    return (
      <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1 rounded-[14px] border-[1.5px] border-slate-300 bg-white p-4 text-sm wrap-anywhere text-slate-600 has-checked:border-persian-blue-600 has-checked:bg-persian-blue-50 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-persian-blue-400">
        <input
          type="radio"
          name="company"
          value={id}
          checked={chosen}
          onChange={() => onChoose(company)}
          className="mt-0.5 size-5 cursor-pointer accent-persian-blue-600 outline-none"
        />
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-display text-[17px] leading-snug font-semibold text-persian-blue-950">
            {name}
          </span>
          <time dateTime={created_at} className="whitespace-nowrap">
            {RegistrationDate.describe(
              created_at,
              this.context.language,
              this.copy,
            )}
          </time>
        </span>
        <span className="col-start-2">{address}</span>
        <span className="col-start-2">
          {`${administrator.name}, ${administrator.role}`}
        </span>
      </label>
    );
  }
}
