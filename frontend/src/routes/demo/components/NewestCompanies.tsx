import { type ReactNode } from "react";
import LoadingFailure from "@/routes/demo/components/LoadingFailure";
import {
  CompaniesApi,
  type ListedCompany,
} from "@/routes/demo/services/CompaniesApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the loader needs: how to render the companies once they arrive, whether to leave out those without buses, which are included by default, optionally whom to tell about them at that moment, and what to do when a retry has put them on the page, which is to move the keyboard focus from the retry button, by then gone. */
interface NewestCompaniesProps {
  children: (companies: ListedCompany[]) => ReactNode;
  onlyWithBuses?: boolean;
  onLoaded?: (companies: ListedCompany[]) => void;
  onReloaded: () => void;
}

/** The state of NewestCompanies: the companies the server sent, or undefined until they arrive, and whether they could not be loaded. */
interface NewestCompaniesState {
  companies?: ListedCompany[];
  loadingFailed: boolean;
}

/** Loads the newest registered companies for the component that shows them. It asks the server for them each time it is put on the page. */
export default class NewestCompanies extends LocalizedComponent<
  NewestCompaniesProps,
  NewestCompaniesState
> {
  state: NewestCompaniesState = { loadingFailed: false };

  /** Load the companies as soon as the component is on the page. */
  async componentDidMount() {
    await this.loadCompanies();
  }

  /** Ask the server for the companies and keep them and pass them on, or keep the fact that they could not be loaded. Once the page shows the companies, call back. */
  private async loadCompanies(onShown?: () => void) {
    const { onlyWithBuses = false } = this.props;
    const result = await CompaniesApi.listNewest(onlyWithBuses);
    if (result.status === "loaded") {
      this.setState({ companies: result.companies }, onShown);
      this.props.onLoaded?.(result.companies);
    } else {
      this.setState({ loadingFailed: true });
    }
  }

  /** Load the companies again after a failure. */
  private readonly retryLoading = () =>
    this.loadCompanies(this.props.onReloaded);

  /** Render the companies as the parent asks. Until they arrive, render nothing or, if they could not be loaded, an offer to try again. */
  render() {
    const { companies, loadingFailed } = this.state;
    if (companies) {
      return this.props.children(companies);
    }
    return (
      loadingFailed && (
        <LoadingFailure
          message={this.copy.demoLoadingFailed}
          onRetry={this.retryLoading}
        />
      )
    );
  }
}
