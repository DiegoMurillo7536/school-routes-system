import { createRef, type ReactNode } from "react";
import CompanyAdder from "@/routes/demo/components/CompanyAdder";
import CompanyCheckCard from "@/routes/demo/components/CompanyCheckCard";
import ErrorText from "@/routes/demo/components/ErrorText";
import NewestCompanies from "@/routes/demo/components/NewestCompanies";
import { type LocatedCompany } from "@/routes/demo/services/CompaniesApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the checklist needs: optionally, the companies to list before the newest ones, the ids of the marked companies, whether to show the error that asks for one, whom to tell when the visitor marks or unmarks one, and the buttons to show below it, except while the form to register a company is open. */
interface CompanyChecklistProps {
  firstCompanies?: readonly LocatedCompany[];
  markedIds: readonly number[];
  companyMissing: boolean;
  onToggle: (company: LocatedCompany) => void;
  children: ReactNode;
}

/** The state of CompanyChecklist: the companies the visitor registered here, newest first, and whether the server answered that it has none with buses. */
interface CompanyChecklistState {
  addedCompanies: LocatedCompany[];
  serverHasNone: boolean;
}

/** The companies registered here, those that go first and the newest ones with buses on the server, to mark those that work with the school, and a way to register one that is missing. */
export default class CompanyChecklist extends LocalizedComponent<
  CompanyChecklistProps,
  CompanyChecklistState
> {
  state: CompanyChecklistState = { addedCompanies: [], serverHasNone: false };

  /** The group of cards, to find the checkbox that gets the focus after a retry or a registration, or when a company is missing. */
  private readonly cardsElement = createRef<HTMLFieldSetElement>();

  /** The way to register a company, to move the focus to its button. */
  private readonly companyAdder = createRef<CompanyAdder>();

  /** Move the keyboard focus to the checkbox of the first card or, if there are no cards, to the button to register a company. */
  readonly focusFirstCard = () => {
    const firstCheckbox = this.cardsElement.current?.querySelector("input");
    if (firstCheckbox) {
      firstCheckbox.focus();
    } else {
      this.companyAdder.current?.focusButton();
    }
  };

  /** Keep whether the server has no companies with buses, once it answers. */
  private readonly followNewest = (companies: LocatedCompany[]) => {
    this.setState({ serverHasNone: companies.length === 0 });
  };

  /** Add the company just registered as the first card, marked and with the focus. */
  private readonly addCompany = (company: LocatedCompany) => {
    this.props.onToggle(company);
    this.setState(
      ({ addedCompanies }) => ({
        addedCompanies: [company, ...addedCompanies],
      }),
      this.focusFirstCard,
    );
  };

  /** The companies that do not wait for the server's list: those registered here and those that go first. */
  private get ownCompanies() {
    return [...this.state.addedCompanies, ...(this.props.firstCompanies ?? [])];
  }

  /** Render the question with the cards, or with the news that there are none to choose from, the error that asks for a company, if one is missing, and below them the way to register one. The companies that do not wait for the server's list are shown even if it cannot be loaded. */
  render() {
    const { companyMissing, children } = this.props;
    const { ownCompanies } = this;
    const errorId = "school-companies-error";
    const noCompanies = this.state.serverHasNone && ownCompanies.length === 0;
    return (
      <>
        <fieldset
          ref={this.cardsElement}
          aria-describedby={companyMissing ? errorId : undefined}
          className="mt-6 flex min-w-0 flex-col gap-2"
        >
          <legend className="mb-2 text-base font-semibold">
            {this.copy.schoolCompaniesQuestion}
          </legend>
          {ownCompanies.map(this.renderCard)}
          <NewestCompanies
            onlyWithBuses
            onLoaded={this.followNewest}
            onReloaded={this.focusFirstCard}
          >
            {(companies) => this.renderNewest(companies)}
          </NewestCompanies>
          {noCompanies && (
            <p className="text-base text-slate-700">
              {this.copy.schoolNoCompanies}
            </p>
          )}
          {companyMissing && (
            <ErrorText id={errorId}>
              {this.copy.schoolNoCompanyMarked}
            </ErrorText>
          )}
        </fieldset>
        <CompanyAdder
          ref={this.companyAdder}
          isFirst={noCompanies}
          onAdded={this.addCompany}
        >
          {children}
        </CompanyAdder>
      </>
    );
  }

  /** Render the server's companies in its order, without those that already have a card. */
  private renderNewest(companies: LocatedCompany[]) {
    const ownIds = this.ownCompanies.map(({ id }) => id);
    return companies
      .filter(({ id }) => !ownIds.includes(id))
      .map(this.renderCard);
  }

  /** Render the card of one company. */
  private readonly renderCard = (company: LocatedCompany) => {
    const { markedIds, onToggle } = this.props;
    return (
      <CompanyCheckCard
        key={company.id}
        company={company}
        marked={markedIds.includes(company.id)}
        onToggle={onToggle}
      />
    );
  };
}
