import { createRef } from "react";
import BusCard from "@/routes/demo/components/BusCard";
import BusCrewIllustration from "@/routes/demo/components/BusCrewIllustration";
import LoadingFailure from "@/routes/demo/components/LoadingFailure";
import NoBuses from "@/routes/demo/components/NoBuses";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import { EmptyBus } from "@/routes/demo/constants";
import { type SavedBus } from "@/routes/demo/services/BusesApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page needs: the name of the company, its buses, newest first, or undefined until they are loaded, whether they could not be loaded, the plate of the bus that the visitor has just saved, if any, what to do when they want to register a bus and how to load the buses again. */
interface BusListPageProps {
  companyName: string;
  buses?: readonly SavedBus[];
  loadingFailed: boolean;
  savedPlate?: string;
  onRegister: () => void;
  onRetry: () => Promise<void>;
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

  /** Render the list of buses and the button to register another one, as wide as the page on phones and as its label on wider screens, or, if there are none, the offer to register one. Until they are loaded, render nothing or, if they could not be loaded, an offer to try again. */
  private renderBuses() {
    const { companyName, buses, loadingFailed, onRegister, onRetry } =
      this.props;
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
      return <NoBuses companyName={companyName} onRegister={onRegister} />;
    }
    return (
      <>
        <ul className="mt-5 flex flex-col gap-3">
          {buses.map((bus) => (
            <BusCard key={bus.id} bus={bus} companyName={companyName} />
          ))}
        </ul>
        <div className="mt-6 sm:w-fit">
          <PrimaryButton type="button" onClick={onRegister}>
            {this.copy.busRegisterAnother}
          </PrimaryButton>
        </div>
      </>
    );
  }

  /** Render the page of the simulation, without the notice, with the drawing of the newest bus, or of an empty one while there are none or they are not loaded, above the message that a bus was saved, if one was, and the buses. */
  render() {
    const { companyName, buses, savedPlate } = this.props;
    const { busListHeading, busSaved } = this.copy;
    return (
      <SimulationPage
        ref={this.page}
        heading={busListHeading(companyName)}
        noticeHidden
        drawing={
          <BusCrewIllustration
            companyName={companyName}
            bus={buses?.at(0) ?? EmptyBus.DATA}
          />
        }
        drawingPlace="above"
      >
        {savedPlate !== undefined && (
          <p
            role="status"
            className="mt-6 rounded-control bg-brand-50 px-4 py-3.5 text-base leading-normal wrap-anywhere text-brand-950"
          >
            {busSaved(savedPlate)}
          </p>
        )}
        {this.renderBuses()}
      </SimulationPage>
    );
  }
}
