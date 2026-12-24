import { createRef } from "react";
import {
  CompaniesApi,
  type ListedCompany,
} from "@/routes/demo/services/CompaniesApi";
import CompaniesLoadingFailure from "@/routes/demo/components/CompaniesLoadingFailure";
import CompanyCard from "@/routes/demo/components/CompanyCard";
import ErrorText from "@/routes/demo/components/ErrorText";
import LocalizedComponent from "@/shared/language/LocalizedComponent";
import NoCompanies from "@/routes/demo/components/NoCompanies";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";

/** What the list needs: the chosen company, or undefined while none is, and whom to tell when the visitor chooses one, when they confirm the choice and when, with none registered, they want to register one. */
interface CompanyListProps {
  chosenCompany?: ListedCompany;
  onChoose: (company: ListedCompany) => void;
  onConfirm: (company: ListedCompany) => void;
  onRegister: () => void;
}

/** The state of CompanyList: the companies the server sent, or undefined until they arrive, whether the last request for them failed or is a retry after a failure, or undefined if neither, and whether the visitor confirmed with none chosen. */
interface CompanyListState {
  companies?: ListedCompany[];
  loadingFailure?: "failed" | "retrying";
  confirmedWithoutChoice: boolean;
}

/** The newest registered companies, to choose one of them. It asks the server for them each time it is put on the page. */
export default class CompanyList extends LocalizedComponent<
  CompanyListProps,
  CompanyListState
> {
  state: CompanyListState = { confirmedWithoutChoice: false };

  /** The group of cards, to find the radio that gets the focus when no company is chosen. */
  private readonly cardsElement = createRef<HTMLFieldSetElement>();

  /** Whether a retry is waiting for the server's answer. It is not state because a second press must see it at once. */
  private isRetrying = false;

  /** Load the companies as soon as the list is on the page. */
  async componentDidMount() {
    await this.loadCompanies();
  }

  /** Ask the server for the companies and keep them, or the fact that they could not be loaded. Once the page shows the companies, call back. */
  private async loadCompanies(onShown?: () => void) {
    const result = await CompaniesApi.listNewest();
    if (result.status === "loaded") {
      this.setState({ companies: result.companies }, onShown);
    } else {
      this.setState({ loadingFailure: "failed" });
    }
  }

  /** Load the companies again, unless a retry is already on its way, and move the keyboard focus from the button, which is gone once they arrive, to the first card. */
  private readonly retryLoading = async () => {
    if (this.isRetrying) {
      return;
    }
    this.isRetrying = true;
    this.setState({ loadingFailure: "retrying" });
    await this.loadCompanies(this.focusFirstCard);
    this.isRetrying = false;
  };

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
    this.cardsElement.current
      ?.querySelector<HTMLInputElement>('input[type="radio"]')
      ?.focus();
  };

  /** Render a card per company in the server's order, the error that asks for a choice, if one is missing, and the button to use the chosen one. Until the companies arrive, render nothing or, if they could not be loaded, an offer to try again. If there are none, render an offer to register the first one. */
  render() {
    const { chosenCompany, onChoose, onRegister } = this.props;
    const { companies, loadingFailure, confirmedWithoutChoice } = this.state;
    if (!companies) {
      return (
        loadingFailure && (
          <CompaniesLoadingFailure
            retrying={loadingFailure === "retrying"}
            onRetry={this.retryLoading}
          />
        )
      );
    }
    if (companies.length === 0) {
      return <NoCompanies onRegister={onRegister} />;
    }
    const errorId = "company-error";
    const choiceMissing = confirmedWithoutChoice && !chosenCompany;
    return (
      <div className="mt-6 flex flex-col gap-6">
        <fieldset
          ref={this.cardsElement}
          aria-describedby={choiceMissing ? errorId : undefined}
          className="flex min-w-0 flex-col gap-2.5"
        >
          <legend className="mb-3 font-display text-[17px] font-semibold text-persian-blue-950">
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
