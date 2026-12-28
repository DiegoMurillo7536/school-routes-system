import { createRef, type SubmitEvent } from "react";
import BusCard from "@/routes/demo/components/BusCard";
import BusColorField from "@/routes/demo/components/BusColorField";
import BusCrewIllustration from "@/routes/demo/components/BusCrewIllustration";
import BusStepForm from "@/routes/demo/components/BusStepForm";
import FakeDataButton from "@/routes/demo/components/FakeDataButton";
import NumberedSteps from "@/routes/demo/components/NumberedSteps";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import { BusColorOptions, BusStepOptions } from "@/routes/demo/constants";
import {
  type BusData,
  BusesApi,
  type SavedBus,
} from "@/routes/demo/services/BusesApi";
import { type RegisteredCompany } from "@/routes/demo/services/CompaniesApi";
import {
  type BusFieldErrors,
  BusFieldRules,
  type BusFieldValues,
} from "@/routes/demo/utils/BusFieldRules";
import { FakeBus } from "@/routes/demo/utils/FakeBus";
import {
  type BusColor,
  type BusFieldName,
  type BusStep,
  type UniqueBusField,
} from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page needs: the company that the bus belongs to. */
interface BusRegistrationProps {
  company: RegisteredCompany;
}

/** The state of BusRegistration. */
interface BusRegistrationState {
  /** The step the visitor is on. */
  step: BusStep;
  /** What each text field holds. */
  values: BusFieldValues;
  /** Why each rejected field was rejected. It holds the reasons and not their texts, so the errors follow the language of the page. */
  fieldErrors: BusFieldErrors;
  /** The chosen color. */
  color: BusColor;
  /** Whether the last save failed for a reason that is not about a field. */
  savingFailed: boolean;
  /** The bus as the server saved it, or undefined until it is saved. */
  savedBus?: SavedBus;
}

/** The page to register a bus of the company selected for the demo: a wide drawing of the bus, which shows what the visitor enters, above the steps to enter the bus, its conductor and its monitor, replaced by the buses of the company once the bus is saved. */
export default class BusRegistration extends LocalizedComponent<
  BusRegistrationProps,
  BusRegistrationState
> {
  state: BusRegistrationState = {
    step: BusStepOptions.DEFAULT,
    values: {},
    fieldErrors: {},
    color: BusColorOptions.DEFAULT,
    savingFailed: false,
  };

  /** The page, to move the focus to its title. */
  private readonly page = createRef<SimulationPage>();

  /** Whether a save is waiting for the server's answer. It is not state because a second press must see it at once. */
  private isSaving = false;

  /** Move the keyboard focus to the title, because this page replaces the one where the visitor selected the company, along with the button they pressed. */
  componentDidMount() {
    this.focusTitle();
  }

  /** Move the keyboard focus to the title of the page. */
  private readonly focusTitle = () => {
    this.page.current?.focusTitle();
  };

  /** Keep what a text field holds and remove its error, which was about its previous value. */
  private readonly changeField = (name: BusFieldName, value: string) => {
    this.setState(({ values, fieldErrors }) => ({
      values: { ...values, [name]: value },
      fieldErrors: { ...fieldErrors, [name]: undefined },
    }));
  };

  /** Keep the color the visitor chose. */
  private readonly chooseColor = (color: BusColor) => {
    this.setState({ color });
  };

  /** Replace what the three steps hold with the data of a fake bus, without errors or the alert of a failed save, and stay in the same step. Do nothing while a save is on its way, because its answer is about the data it was sent with. */
  private readonly fillWithFakeData = () => {
    if (!this.isSaving) {
      this.setState({
        ...FakeBus.create(),
        fieldErrors: {},
        savingFailed: false,
      });
    }
  };

  /** Return the step that many places after the current one, or before it if the number is negative, or undefined if there is none. */
  private stepAt(distance: number): BusStep | undefined {
    const { IN_ORDER } = BusStepOptions;
    return IN_ORDER[IN_ORDER.indexOf(this.state.step) + distance];
  }

  /** Open the next step without reloading the page or, in the last one, save the bus. If a field of the current step breaks the rules, the visitor stays in it instead, with an error on each rejected field and the focus on the first one. */
  private readonly finishStep = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { step, values } = this.state;
    const fieldErrors = BusFieldRules.check(step, values);
    this.setState({ fieldErrors });
    const rejectedField = BusStepOptions.FIELDS[step].find(
      (name) => fieldErrors[name],
    );
    if (rejectedField) {
      this.openStep(step, rejectedField);
      return;
    }
    const nextStep = this.stepAt(1);
    if (nextStep) {
      this.openStep(nextStep);
    } else {
      void this.saveBus();
    }
  };

  /** Go back to the previous step, unless a save is on its way, because its answer is about the data it was sent with. */
  private readonly goBack = () => {
    const previousStep = this.stepAt(-1);
    if (previousStep && !this.isSaving) {
      this.openStep(previousStep);
    }
  };

  /** Show that step without the alert of a failed save and, once it is no longer hidden, move the keyboard focus to that field, which is its first one by default. */
  private openStep(
    step: BusStep,
    field: BusFieldName = BusStepOptions.FIELDS[step][0],
  ) {
    this.setState({ step, savingFailed: false }, () =>
      document.getElementById(field)?.focus(),
    );
  }

  /** Open the step of that field, with the error that its value belongs to another bus and the focus on it. */
  private rejectTakenField(field: UniqueBusField) {
    const step = BusStepOptions.IN_ORDER.find((candidate) =>
      BusStepOptions.FIELDS[candidate].includes(field),
    );
    if (step) {
      this.setState({ fieldErrors: { [field]: "taken" } });
      this.openStep(step, field);
    }
  }

  /** Save the bus with its conductor and its monitor, unless a save is already on its way. Once saved, the buses of the company replace the steps and the title gets the focus. If a value belongs to another bus, the visitor goes back to the step of its field. If it is not saved for any other reason, the page stays as the visitor left it, with an alert that saving failed. */
  private async saveBus() {
    if (this.isSaving) {
      return;
    }
    this.setState({ savingFailed: false });
    this.isSaving = true;
    const result = await BusesApi.save(this.props.company.id, this.busData());
    this.isSaving = false;
    if (result.status === "saved") {
      this.setState({ savedBus: result.bus }, this.focusTitle);
    } else if (result.status === "fieldTaken") {
      this.rejectTakenField(result.field);
    } else {
      this.setState({ savingFailed: true });
    }
  }

  /** Return what the visitor entered in the three steps, without outer spaces, in the shape the server expects. */
  private busData(): BusData {
    const { color, values } = this.state;
    /** Return the trimmed text of one field. */
    const valueOf = (name: BusFieldName) => BusFieldRules.textOf(name, values);
    return {
      plate: valueOf("plate"),
      model: valueOf("model"),
      color,
      conductor: {
        name: valueOf("conductor.name"),
        document: valueOf("conductor.document"),
        phone: valueOf("conductor.phone"),
        license_number: valueOf("conductor.license_number"),
      },
      monitor: {
        name: valueOf("monitor.name"),
        document: valueOf("monitor.document"),
        phone: valueOf("monitor.phone"),
      },
    };
  }

  /** Render the button to fill the steps with fake data, their indicator and the form of each one. The steps the visitor is not on are only hidden, so that they keep what the visitor entered. */
  private renderSteps() {
    const {
      step: currentStep,
      values,
      color,
      fieldErrors,
      savingFailed,
    } = this.state;
    const { busSteps, busContinue, busSave, busSavingFailed } = this.copy;
    const { IN_ORDER } = BusStepOptions;
    const lastStep = IN_ORDER.at(-1);
    return (
      <>
        <FakeDataButton onFill={this.fillWithFakeData} />
        <NumberedSteps
          steps={IN_ORDER}
          names={busSteps}
          currentStep={currentStep}
        />
        {IN_ORDER.map((step, index) => (
          <div key={step} hidden={step !== currentStep}>
            <BusStepForm
              step={step}
              values={values}
              fieldErrors={fieldErrors}
              finishLabel={step === lastStep ? busSave : busContinue}
              onFieldChange={this.changeField}
              onFinish={this.finishStep}
              onBack={index > 0 ? this.goBack : undefined}
              failureMessage={
                savingFailed && step === lastStep ? busSavingFailed : undefined
              }
            >
              {step === "bus" && (
                <BusColorField
                  chosenColor={color}
                  onChoose={this.chooseColor}
                />
              )}
            </BusStepForm>
          </div>
        ))}
      </>
    );
  }

  /** Render the message that the bus was saved and the buses of the company, which are only that one. */
  private renderSavedBus(savedBus: SavedBus) {
    return (
      <>
        <p
          role="status"
          className="mt-6 rounded-control bg-brand-50 px-4 py-3.5 text-base leading-normal wrap-anywhere text-brand-950"
        >
          {this.copy.busSaved(savedBus.plate)}
        </p>
        <ul className="mt-5 flex flex-col gap-3">
          <BusCard bus={savedBus} companyName={this.props.company.name} />
        </ul>
      </>
    );
  }

  /** Render the page of the simulation with the drawing of the bus, as it was saved or as the visitor enters it, above the steps or above the buses of the company, which hide the notice. */
  render() {
    const { name } = this.props.company;
    const { savedBus } = this.state;
    const { busHeading, busListHeading } = this.copy;
    return (
      <SimulationPage
        ref={this.page}
        heading={savedBus ? busListHeading(name) : busHeading(name)}
        noticeHidden={savedBus !== undefined}
        drawing={
          <BusCrewIllustration
            companyName={name}
            bus={savedBus ?? this.busData()}
          />
        }
        drawingPlace="above"
      >
        {savedBus ? this.renderSavedBus(savedBus) : this.renderSteps()}
      </SimulationPage>
    );
  }
}
