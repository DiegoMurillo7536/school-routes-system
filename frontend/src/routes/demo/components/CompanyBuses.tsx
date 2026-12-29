import { Component } from "react";
import BusListPage from "@/routes/demo/components/BusListPage";
import BusRegistration from "@/routes/demo/components/BusRegistration";
import { BusListLimit } from "@/routes/demo/constants";
import { BusesApi, type SavedBus } from "@/routes/demo/services/BusesApi";
import { type RegisteredCompany } from "@/routes/demo/services/CompaniesApi";

/** What the component needs: the company that the buses belong to, and whether the visitor has just registered it, so it has none yet. */
interface CompanyBusesProps {
  company: RegisteredCompany;
  justRegistered: boolean;
}

/** The state of CompanyBuses: the newest buses of the company, newest first, or undefined until they are loaded, whether the visitor is registering another one, and the plate of the one they have just saved, or undefined if they have not. */
interface CompanyBusesState {
  buses?: SavedBus[];
  registering: boolean;
  savedPlate?: string;
}

/** Keeps the newest buses of the company selected for the demo and shows either the steps to register one or the page with all of them. The visitor starts in the steps if the company has none. */
export default class CompanyBuses extends Component<
  CompanyBusesProps,
  CompanyBusesState
> {
  state: CompanyBusesState = this.props.justRegistered
    ? { buses: [], registering: true }
    : { registering: false };

  /** Load the buses as soon as the component is on the page, unless the company has just been registered. */
  async componentDidMount() {
    if (!this.props.justRegistered) {
      await this.loadBuses();
    }
  }

  /** Ask the server for the buses and keep them, and open the steps if there are none. */
  private async loadBuses() {
    const result = await BusesApi.listNewest(this.props.company.id);
    if (result.status === "loaded") {
      const { buses } = result;
      this.setState({ buses, registering: buses.length === 0 });
    }
  }

  /** Open the steps, which start empty because they are put on the page again, and forget the bus saved before, so that its message does not come back. */
  private readonly openSteps = () => {
    this.setState({ registering: true, savedPlate: undefined });
  };

  /** Leave the steps, along with what was typed in them, and show the buses. */
  private readonly leaveForLater = () => {
    this.setState({ registering: false });
  };

  /** Put the bus just saved before the others and show the newest ones. */
  private readonly addBus = (bus: SavedBus) => {
    this.setState(({ buses = [] }) => ({
      buses: [bus, ...buses].slice(0, BusListLimit.MAX_BUSES),
      registering: false,
      savedPlate: bus.plate,
    }));
  };

  /** Render the steps or the page with the buses. */
  render() {
    const { company } = this.props;
    const { buses, registering, savedPlate } = this.state;
    return registering ? (
      <BusRegistration
        company={company}
        onSaved={this.addBus}
        onLater={this.leaveForLater}
      />
    ) : (
      <BusListPage
        companyName={company.name}
        buses={buses}
        savedPlate={savedPlate}
        onRegister={this.openSteps}
      />
    );
  }
}
