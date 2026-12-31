import { type ReactNode } from "react";
import LoadedList from "@/routes/demo/components/LoadedList";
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

/** Loads the newest registered companies for the component that shows them. It asks the server for them each time it is put on the page. */
export default class NewestCompanies extends LocalizedComponent<NewestCompaniesProps> {
  /** Ask the server for the companies. */
  private readonly load = () =>
    CompaniesApi.listNewest(this.props.onlyWithBuses ?? false);

  /** Render the companies as the parent asks, once they are loaded. */
  render() {
    const { children, onLoaded, onReloaded } = this.props;
    return (
      <LoadedList
        load={this.load}
        failureMessage={this.copy.demoLoadingFailed}
        onLoaded={onLoaded}
        onReloaded={onReloaded}
      >
        {children}
      </LoadedList>
    );
  }
}
