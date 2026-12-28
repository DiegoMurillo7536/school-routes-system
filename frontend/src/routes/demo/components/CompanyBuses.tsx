import { Component } from "react";
import BusListPage from "@/routes/demo/components/BusListPage";
import BusRegistration from "@/routes/demo/components/BusRegistration";
import { type SavedBus } from "@/routes/demo/services/BusesApi";
import { type RegisteredCompany } from "@/routes/demo/services/CompaniesApi";

/** What the component needs: the company that the buses belong to. */
interface CompanyBusesProps {
  company: RegisteredCompany;
}

/** The state of CompanyBuses: the buses of the company, newest first, whether the visitor is registering another one, and the plate of the one they have just saved, or undefined if they have not. */
interface CompanyBusesState {
  buses: SavedBus[];
  registering: boolean;
  savedPlate?: string;
}

/** Keeps the buses of the company selected for the demo and shows either the steps to register one, where the visitor starts, or the page with all of them. */
export default class CompanyBuses extends Component<
  CompanyBusesProps,
  CompanyBusesState
> {
  state: CompanyBusesState = { buses: [], registering: true };

  /** Open the steps, which start empty because they are put on the page again. */
  private readonly openSteps = () => {
    this.setState({ registering: true });
  };

  /** Leave the steps, along with what was typed in them, and show the buses. */
  private readonly leaveForLater = () => {
    this.setState({ registering: false });
  };

  /** Put the bus just saved before the others and show them. */
  private readonly addBus = (bus: SavedBus) => {
    this.setState(({ buses }) => ({
      buses: [bus, ...buses],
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
