import { createRef } from "react";
import BusCard from "@/routes/demo/components/BusCard";
import BusListActions from "@/routes/demo/components/BusListActions";
import BusCrewIllustration from "@/routes/demo/components/BusCrewIllustration";
import LoadingFailure from "@/routes/demo/components/LoadingFailure";
import NoBuses from "@/routes/demo/components/NoBuses";
import SavedMessage from "@/routes/demo/components/SavedMessage";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import { EmptyBus } from "@/routes/demo/constants";
import { type SavedBus } from "@/routes/demo/services/BusesApi";
import { type RegisteredCompany } from "@/routes/demo/services/CompaniesApi";
import { type SavedStudent } from "@/routes/demo/services/StudentsApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page needs: the company, its buses, newest first, or undefined until they are loaded, whether they could not be loaded, the plate of the bus that the visitor has just saved, if any, what to do when they want to register a bus, how to load the buses again and whom to give the students of the company once they are loaded. */
interface BusListPageProps {
  company: RegisteredCompany;
  buses?: readonly SavedBus[];
  loadingFailed: boolean;
  savedPlate?: string;
  onRegister: () => void;
  onRetry: () => Promise<void>;
  onStudentsLoaded: (students: SavedStudent[]) => void;
}

/** The page with the buses of the company selected for the demo, below a wide drawing of the newest one. */
export default class BusListPage extends LocalizedComponent<BusListPageProps> {
  /** The page, to move the focus to its title. */
  private readonly page = createRef<SimulationPage>();

  /** Move the keyboard focus to the title, because this page replaces the one with the button that the visitor pressed to open it. */
  componentDidMount() {
    this.focusTitle();
  }

  /** Move the keyboard focus to the title of the page. */
  focusTitle() {
    this.page.current?.focusTitle();
  }

  /** Render the list of buses and the buttons to register another one and to see the students, or, if there are none, the offer to register one. Until they are loaded, render nothing or, if they could not be loaded, an offer to try again. */
  private renderBuses() {
    const {
      company,
      buses,
      loadingFailed,
      onRegister,
      onRetry,
      onStudentsLoaded,
    } = this.props;
    if (!buses) {
      return (
        loadingFailed && (
          <LoadingFailure
            message={this.copy.busLoadingFailed}
            onRetry={onRetry}
          />
        )
      );
    }
    if (buses.length === 0) {
      return <NoBuses companyName={company.name} onRegister={onRegister} />;
    }
    return (
      <>
        <ul className="mt-5 flex flex-col gap-3">
          {buses.map((bus) => (
            <BusCard key={bus.id} bus={bus} companyName={company.name} />
          ))}
        </ul>
        <BusListActions
          companyId={company.id}
          onRegister={onRegister}
          onStudentsLoaded={onStudentsLoaded}
        />
      </>
    );
  }

  /** Render the page of the simulation, without the notice, with the drawing of the newest bus, or of an empty one while there are none or they are not loaded, above the message that a bus was saved, if one was, and the buses. */
  render() {
    const { company, buses, savedPlate } = this.props;
    const { busListHeading, busSaved } = this.copy;
    return (
      <SimulationPage
        ref={this.page}
        heading={busListHeading(company.name)}
        noticeHidden
        drawing={
          <BusCrewIllustration
            companyName={company.name}
            bus={buses?.at(0) ?? EmptyBus.DATA}
          />
        }
        drawingPlace="above"
      >
        {savedPlate !== undefined && (
          <SavedMessage>{busSaved(savedPlate)}</SavedMessage>
        )}
        {this.renderBuses()}
      </SimulationPage>
    );
  }
}
