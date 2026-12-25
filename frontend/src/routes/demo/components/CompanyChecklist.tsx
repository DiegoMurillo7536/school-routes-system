import { createRef, type ReactNode } from "react";
import CompanyCheckCard from "@/routes/demo/components/CompanyCheckCard";
import CompanyForm from "@/routes/demo/components/CompanyForm";
import NewestCompanies from "@/routes/demo/components/NewestCompanies";
import { type LocatedCompany } from "@/routes/demo/services/CompaniesApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the checklist needs: the ids of the marked companies, whom to tell when the visitor marks or unmarks one, and the buttons to show below it, except while the form to register a company is open. */
interface CompanyChecklistProps {
  markedIds: readonly number[];
  onToggle: (companyId: number) => void;
  children: ReactNode;
}

/** The state of CompanyChecklist: the companies the visitor registered here, newest first, and whether the form to register one is open. */
interface CompanyChecklistState {
  addedCompanies: LocatedCompany[];
  formOpen: boolean;
}

/** The companies registered here and the newest ones on the server, to mark those that work with the school, and a form to register one that is missing. */
export default class CompanyChecklist extends LocalizedComponent<
  CompanyChecklistProps,
  CompanyChecklistState
> {
  state: CompanyChecklistState = { addedCompanies: [], formOpen: false };

  /** The group of cards, to find the checkbox that gets the focus after a retry or a registration. */
  private readonly cardsElement = createRef<HTMLFieldSetElement>();

  /** The button that opens the form, to give it the focus back. */
  private readonly openButton = createRef<HTMLButtonElement>();

  /** The form, to move the focus to it. */
  private readonly companyForm = createRef<CompanyForm>();

  /** Move the keyboard focus to the checkbox of the first card or, if there are no cards, to the button that opens the form. */
  private readonly focusFirstCard = () => {
    const firstCheckbox = this.cardsElement.current?.querySelector("input");
    (firstCheckbox ?? this.openButton.current)?.focus();
  };

  /** Open the form with the focus on its first field. */
  private readonly openForm = () => {
    this.setState({ formOpen: true }, () =>
      this.companyForm.current?.focusFirstField(),
    );
  };

  /** Close the form without registering a company and give the focus back to the button that opened it. */
  private readonly cancelForm = () => {
    this.setState({ formOpen: false }, () => this.openButton.current?.focus());
  };

  /** Close the form and add the company just registered as the first card, marked and with the focus. */
  private readonly addCompany = (company: LocatedCompany) => {
    this.props.onToggle(company.id);
    this.setState(
      ({ addedCompanies }) => ({
        addedCompanies: [company, ...addedCompanies],
        formOpen: false,
      }),
      this.focusFirstCard,
    );
  };

  /** Render the question with the cards, and below them the form or the button that opens it with the other buttons. The companies registered here do not wait for the server's list, so they are shown even if it cannot be loaded. */
  render() {
    const { addedCompanies, formOpen } = this.state;
    return (
      <>
        <fieldset
          ref={this.cardsElement}
          className="mt-6 flex min-w-0 flex-col gap-2"
        >
          <legend className="mb-2 text-base font-semibold">
            {this.copy.schoolCompaniesQuestion}
          </legend>
          {addedCompanies.map(this.renderCard)}
          <NewestCompanies onReloaded={this.focusFirstCard}>
            {(companies) => this.renderNewest(companies)}
          </NewestCompanies>
        </fieldset>
        {formOpen ? (
          <CompanyForm
            ref={this.companyForm}
            onRegistered={this.addCompany}
            onCancel={this.cancelForm}
          />
        ) : (
          <>
            <button
              ref={this.openButton}
              type="button"
              onClick={this.openForm}
              className="mt-4.5 min-h-12 w-full cursor-pointer rounded-control border-[1.5px] border-dashed border-brand-600 bg-white px-5.5 font-display text-base font-semibold text-brand-700 hover:bg-brand-50 hover:text-brand-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              {this.copy.schoolRegisterCompany}
            </button>
            {this.props.children}
          </>
        )}
      </>
    );
  }

  /** Render the server's companies in its order, without those registered here, which already have a card, or say that there are no companies at all. */
  private renderNewest(companies: LocatedCompany[]) {
    const { addedCompanies } = this.state;
    if (companies.length === 0 && addedCompanies.length === 0) {
      return (
        <p className="text-base text-slate-700">
          {this.copy.schoolNoCompanies}
        </p>
      );
    }
    const addedIds = addedCompanies.map(({ id }) => id);
    return companies
      .filter(({ id }) => !addedIds.includes(id))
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
