import { Component, type ReactNode } from "react";
import CompaniesLoadingFailure from "@/routes/demo/components/CompaniesLoadingFailure";
import {
  CompaniesApi,
  type ListedCompany,
} from "@/routes/demo/services/CompaniesApi";

/** What the loader needs: how to render the companies once they arrive, optionally whom to tell about them at that moment, and what to do when a retry has put them on the page, which is to move the keyboard focus from the retry button, by then gone. */
interface NewestCompaniesProps {
  children: (companies: ListedCompany[]) => ReactNode;
  onLoaded?: (companies: ListedCompany[]) => void;
  onReloaded: () => void;
}

/** The state of NewestCompanies: the companies the server sent, or undefined until they arrive, and whether the last request for them failed or is a retry after a failure, or undefined if neither. */
interface NewestCompaniesState {
  companies?: ListedCompany[];
  loadingFailure?: "failed" | "retrying";
}

/** Loads the newest registered companies for the component that shows them. It asks the server for them each time it is put on the page. */
export default class NewestCompanies extends Component<
  NewestCompaniesProps,
  NewestCompaniesState
> {
  state: NewestCompaniesState = {};

  /** Whether a retry is waiting for the server's answer. It is not state because a second press must see it at once. */
  private isRetrying = false;

  /** Load the companies as soon as the component is on the page. */
  async componentDidMount() {
    await this.loadCompanies();
  }

  /** Ask the server for the companies and keep them and pass them on, or keep the fact that they could not be loaded. Once the page shows the companies, call back. */
  private async loadCompanies(onShown?: () => void) {
    const result = await CompaniesApi.listNewest();
    if (result.status === "loaded") {
      this.setState({ companies: result.companies }, onShown);
      this.props.onLoaded?.(result.companies);
    } else {
      this.setState({ loadingFailure: "failed" });
    }
  }

  /** Load the companies again, unless a retry is already on its way. */
  private readonly retryLoading = async () => {
    if (this.isRetrying) {
      return;
    }
    this.isRetrying = true;
    this.setState({ loadingFailure: "retrying" });
    await this.loadCompanies(this.props.onReloaded);
    this.isRetrying = false;
  };

  /** Render the companies as the parent asks. Until they arrive, render nothing or, if they could not be loaded, an offer to try again. */
  render() {
    const { companies, loadingFailure } = this.state;
    if (companies) {
      return this.props.children(companies);
    }
    return (
      loadingFailure && (
        <CompaniesLoadingFailure
          retrying={loadingFailure === "retrying"}
          onRetry={this.retryLoading}
        />
      )
    );
  }
}
