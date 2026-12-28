import { createRef } from "react";
import { type ListedCompany } from "@/routes/demo/services/CompaniesApi";
import CompanyCard from "@/routes/demo/components/CompanyCard";
import ErrorText from "@/routes/demo/components/ErrorText";
import LocalizedComponent from "@/shared/language/LocalizedComponent";
import NewestCompanies from "@/routes/demo/components/NewestCompanies";
import NoCompanies from "@/routes/demo/components/NoCompanies";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";

/** What the list needs: the chosen company, or undefined while none is, and whom to tell when the visitor chooses one, when they confirm the choice and when, with none registered, they want to register one. */
interface CompanyListProps {
  chosenCompany?: ListedCompany;
  onChoose: (company: ListedCompany) => void;
  onConfirm: (company: ListedCompany) => void;
  onRegister: () => void;
}

/** The state of CompanyList: whether the visitor confirmed with no company chosen. */
interface CompanyListState {
  confirmedWithoutChoice: boolean;
}

/** The newest registered companies, to choose one of them. */
export default class CompanyList extends LocalizedComponent<
  CompanyListProps,
  CompanyListState
> {
  state: CompanyListState = { confirmedWithoutChoice: false };

  /** The group of cards, to find the radio that gets the focus after a retry or when no company is chosen. */
  private readonly cardsElement = createRef<HTMLFieldSetElement>();

  /** Confirm the chosen company or, if there is none, ask for one and move the keyboard focus to the first card without choosing it. */
  private readonly confirmChoice = () => {
    const { chosenCompany, onConfirm } = this.props;
    if (chosenCompany) {
      onConfirm(chosenCompany);
      return;
    }
    this.setState({ confirmedWithoutChoice: true }, this.focusFirstCard);
  };

  /** Move the keyboard focus to the radio of the first card. */
  private readonly focusFirstCard = () => {
    this.cardsElement.current?.querySelector("input")?.focus();
  };

  /** Render the companies once they are loaded or, if there are none, an offer to register the first one. */
  render() {
    return (
      <NewestCompanies onReloaded={this.focusFirstCard}>
        {(companies) =>
          companies.length === 0 ? (
            <NoCompanies onRegister={this.props.onRegister} />
          ) : (
            this.renderChoice(companies)
          )
        }
      </NewestCompanies>
    );
  }

  /** Render a card per company in the server's order, the error that asks for a choice, if one is missing, and the button to use the chosen one. */
  private renderChoice(companies: ListedCompany[]) {
    const { chosenCompany, onChoose } = this.props;
    const errorId = "company-error";
    const choiceMissing = this.state.confirmedWithoutChoice && !chosenCompany;
    return (
      <div className="mt-6 flex flex-col gap-6">
        <fieldset
          ref={this.cardsElement}
          aria-describedby={choiceMissing ? errorId : undefined}
          className="flex min-w-0 flex-col gap-2.5"
        >
          <legend className="mb-3 font-display text-lg font-semibold text-brand-950">
            {this.copy.demoCompanyListName}
          </legend>
          {companies.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              chosen={company.id === chosenCompany?.id}
              onChoose={onChoose}
            />
          ))}
          {choiceMissing && (
            <ErrorText id={errorId}>{this.copy.demoNoCompanyChosen}</ErrorText>
          )}
        </fieldset>
        <PrimaryButton type="button" onClick={this.confirmChoice}>
          {this.copy.demoUseCompany}
        </PrimaryButton>
      </div>
    );
  }
}
