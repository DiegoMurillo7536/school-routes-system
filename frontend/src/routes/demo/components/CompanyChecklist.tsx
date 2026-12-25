import { createRef } from "react";
import CompanyCheckCard from "@/routes/demo/components/CompanyCheckCard";
import NewestCompanies from "@/routes/demo/components/NewestCompanies";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the checklist needs: the ids of the marked companies and whom to tell when the visitor marks or unmarks one. */
interface CompanyChecklistProps {
  markedIds: readonly number[];
  onToggle: (companyId: number) => void;
}

/** The newest registered companies, to mark those that work with the school. */
export default class CompanyChecklist extends LocalizedComponent<CompanyChecklistProps> {
  /** The group of cards, to find the checkbox that gets the focus after a retry. */
  private readonly cardsElement = createRef<HTMLFieldSetElement>();

  /** Move the keyboard focus to the checkbox of the first card. */
  private readonly focusFirstCard = () => {
    this.cardsElement.current?.querySelector("input")?.focus();
  };

  /** Render the question and a card per company in the server's order, once they are loaded. */
  render() {
    const { markedIds, onToggle } = this.props;
    return (
      <NewestCompanies onReloaded={this.focusFirstCard}>
        {(companies) => (
          <fieldset
            ref={this.cardsElement}
            className="mt-6 flex min-w-0 flex-col gap-2"
          >
            <legend className="mb-2 text-base font-semibold">
              {this.copy.schoolCompaniesQuestion}
            </legend>
            {companies.map((company) => (
              <CompanyCheckCard
                key={company.id}
                company={company}
                marked={markedIds.includes(company.id)}
                onToggle={onToggle}
              />
            ))}
          </fieldset>
        )}
      </NewestCompanies>
    );
  }
}
