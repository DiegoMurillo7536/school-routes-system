import { createRef } from "react";
import {
  CompaniesApi,
  type ListedCompany,
} from "@/routes/demo/services/CompaniesApi";
import CompaniesLoadingFailure from "@/routes/demo/components/CompaniesLoadingFailure";
import CompanyCheckCard from "@/routes/demo/components/CompanyCheckCard";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the checklist needs: the ids of the marked companies and whom to tell when the visitor marks or unmarks one. */
interface CompanyChecklistProps {
  markedIds: readonly number[];
  onToggle: (companyId: number) => void;
}

/** The state of CompanyChecklist: the companies the server sent, or undefined until they arrive, and whether the last request for them failed or is a retry after a failure, or undefined if neither. */
interface CompanyChecklistState {
  companies?: ListedCompany[];
  loadingFailure?: "failed" | "retrying";
}

/** The newest registered companies, to mark those that work with the school. It asks the server for them once, when it is put on the page. */
export default class CompanyChecklist extends LocalizedComponent<
  CompanyChecklistProps,
  CompanyChecklistState
> {
  state: CompanyChecklistState = {};

  /** The group of cards, to find the checkbox that gets the focus after a retry. */
  private readonly cardsElement = createRef<HTMLFieldSetElement>();

  /** Load the companies as soon as the checklist is on the page. */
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

  /** Load the companies again and move the keyboard focus from the button, which is gone once they arrive, to the first card. */
  private readonly retryLoading = async () => {
    this.setState({ loadingFailure: "retrying" });
    await this.loadCompanies(() =>
      this.cardsElement.current?.querySelector("input")?.focus(),
    );
  };

  /** Render the question and a card per company in the server's order. Until the companies arrive, render nothing or, if they could not be loaded, an offer to try again. */
  render() {
    const { markedIds, onToggle } = this.props;
    const { companies, loadingFailure } = this.state;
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
    return (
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
    );
  }
}
