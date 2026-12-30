import { type ReactNode } from "react";
import { CompanyCardLook } from "@/routes/demo/constants";
import { type ListedSchool } from "@/routes/demo/services/SchoolsApi";
import { RegistrationDate } from "@/routes/demo/utils/RegistrationDate";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the card needs: the school it shows, whether it is the chosen one, whom to tell when the visitor chooses it, and what to show below it while it is chosen. */
interface SchoolCardProps {
  school: ListedSchool;
  chosen: boolean;
  onChoose: (school: ListedSchool) => void;
  children: ReactNode;
}

/** A radio card that offers one existing school, which grows with more content once it is chosen. */
export default class SchoolCard extends LocalizedComponent<SchoolCardProps> {
  /** Render the radio on the left of the school's name and creation date and its counts, all of it as its label, and the content of the chosen school below, in line with the text. The card shows the focus of its radio but not that of its content, which shows its own. */
  render() {
    const { school, chosen, onChoose, children } = this.props;
    const { id, name, created_at, companies, student_count } = school;
    return (
      <div
        className={`has-[[name=school]:focus-visible]:outline-3 has-[[name=school]:focus-visible]:outline-offset-2 has-[[name=school]:focus-visible]:outline-brand-600 ${CompanyCardLook.SURFACE_CLASSES}`}
      >
        <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1 p-4">
          <input
            type="radio"
            name="school"
            value={id}
            checked={chosen}
            onChange={() => onChoose(school)}
            className="mt-0.5 size-5 cursor-pointer accent-brand-600 outline-none"
          />
          <span className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-display text-lg leading-snug font-semibold text-brand-950">
              {name}
            </span>{" "}
            <time dateTime={created_at} className="whitespace-nowrap">
              {RegistrationDate.describe(
                created_at,
                this.context.language,
                this.copy,
              )}
            </time>
          </span>{" "}
          <span className="col-start-2">
            {this.copy.schoolCounts(companies.length, student_count)}
          </span>
        </label>
        {chosen && <div className="pr-4 pb-4 pl-12">{children}</div>}
      </div>
    );
  }
}
