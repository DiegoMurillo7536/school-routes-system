import { createRef, type SubmitEvent } from "react";
import BusColorField from "@/routes/demo/components/BusColorField";
import DemoTextField from "@/routes/demo/components/DemoTextField";
import NumberedSteps from "@/routes/demo/components/NumberedSteps";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import WideBusIllustration from "@/routes/demo/components/WideBusIllustration";
import { BusStepOptions } from "@/routes/demo/constants";
import { type RegisteredCompany } from "@/routes/demo/services/CompaniesApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page needs: the company that the bus belongs to. */
interface BusRegistrationProps {
  company: RegisteredCompany;
}

/** The page to register a bus of the company selected for the demo: a wide drawing of the bus with the company name painted on it, above the steps and the fields of the first one. */
export default class BusRegistration extends LocalizedComponent<BusRegistrationProps> {
  /** The page, to move the focus to its title. */
  private readonly page = createRef<SimulationPage>();

  /** Move the keyboard focus to the title, because this page replaces the one where the visitor selected the company, along with the button they pressed. */
  componentDidMount() {
    this.page.current?.focusTitle();
  }

  /** Keep the browser from reloading the page when the visitor continues. */
  private readonly continueToNextStep = (
    event: SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
  };

  /** Render the page of the simulation with the drawing above the steps and the form of the bus. */
  render() {
    const { name } = this.props.company;
    const { busHeading, busSteps, busFields, busContinue } = this.copy;
    return (
      <SimulationPage
        ref={this.page}
        heading={busHeading(name)}
        drawing={<WideBusIllustration companyName={name} />}
        drawingPlace="above"
      >
        <NumberedSteps
          steps={BusStepOptions.IN_ORDER}
          names={busSteps}
          currentStep={BusStepOptions.DEFAULT}
        />
        <form
          onSubmit={this.continueToNextStep}
          className="mt-6 flex flex-col gap-6"
        >
          <div className="flex flex-col gap-4.5 rounded-card bg-brand-50 p-4 sm:p-6">
            <div className="grid gap-4.5 sm:grid-cols-2 sm:gap-4">
              <DemoTextField name="plate" copy={busFields.plate} />
              <DemoTextField name="model" copy={busFields.model} />
            </div>
            <BusColorField />
          </div>
          <div className="sm:w-fit">
            <PrimaryButton type="submit">{busContinue}</PrimaryButton>
          </div>
        </form>
      </SimulationPage>
    );
  }
}
