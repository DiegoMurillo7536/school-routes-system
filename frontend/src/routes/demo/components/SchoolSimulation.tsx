import { createRef, type RefObject, type SubmitEvent } from "react";
import CompanyChecklist from "@/routes/demo/components/CompanyChecklist";
import FailureAlert from "@/routes/demo/components/FailureAlert";
import NumberedSteps from "@/routes/demo/components/NumberedSteps";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SchoolIllustration from "@/routes/demo/components/SchoolIllustration";
import SchoolNameForm from "@/routes/demo/components/SchoolNameForm";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import SelectionConfirmation from "@/routes/demo/components/SelectionConfirmation";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import { SchoolNameLimit, SchoolStepOptions } from "@/routes/demo/constants";
import { type RegisteredCompany } from "@/routes/demo/services/CompaniesApi";
import {
  type CreatedSchool,
  SchoolsApi,
} from "@/routes/demo/services/SchoolsApi";
import {
  type FieldErrorReason,
  RequiredTextRules,
} from "@/routes/demo/utils/RequiredTextRules";
import { type SchoolStep } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** The state of SchoolSimulation. */
interface SchoolSimulationState {
  /** The step the visitor is on. */
  step: SchoolStep;
  /** The name in its field, as the visitor wrote it. */
  schoolName: string;
  /** Why that name was rejected, by the rules or by the server, or undefined if it was not. */
  schoolNameError?: FieldErrorReason;
  /** The marked companies, in the order they were marked. */
  markedCompanies: RegisteredCompany[];
  /** Whether the visitor tried to save the school with no company marked. */
  companyMissing: boolean;
  /** Whether the last save failed for a reason that is not about the name. */
  savingFailed: boolean;
  /** The school as the server saved it, or undefined until it is created. */
  createdSchool?: CreatedSchool;
}

/** The simulation of a school: the page of a simulation with the steps to create a fake school, first its name and then the companies that work with it, replaced by a confirmation once it is created, beside a drawing of the school with the name of each marked company on its own bus. */
export default class SchoolSimulation extends LocalizedComponent<
  object,
  SchoolSimulationState
> {
  state: SchoolSimulationState = {
    step: SchoolStepOptions.DEFAULT,
    schoolName: "",
    markedCompanies: [],
    companyMissing: false,
    savingFailed: false,
  };

  /** The step to name the school, to move the focus to it. */
  private readonly schoolStep = createRef<HTMLDivElement>();

  /** The step to mark the companies, to move the focus to it. */
  private readonly companiesStep = createRef<HTMLDivElement>();

  /** The checklist of the companies, to move the focus to its first card. */
  private readonly companyChecklist = createRef<CompanyChecklist>();

  /** Whether a save is waiting for the server's answer. It is not state because a second press must see it at once. */
  private isSaving = false;

  /** Open the step to mark the companies without reloading the page. If the name breaks the rules, the visitor stays in the first step instead, with the error in the field, which gets the focus. */
  private readonly openCompanies = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const schoolNameError = RequiredTextRules.check(
      this.state.schoolName.trim(),
      SchoolNameLimit.MAX_CHARACTERS,
    );
    if (schoolNameError) {
      this.setState({ schoolNameError });
      this.openSchool();
      return;
    }
    this.openStep("companies", this.companiesStep);
  };

  /** Show the step to name the school, with the focus on its field. */
  private readonly openSchool = () => {
    this.openStep("school", this.schoolStep);
  };

  /** Go back to the step to name the school, unless a save is on its way, because its answer is about the name it was sent with. */
  private readonly goBack = () => {
    if (!this.isSaving) {
      this.openSchool();
    }
  };

  /** Show that step without the error of a missing company or the alert of a failed save and, once it is no longer hidden, move the keyboard focus to its first field or, if it has none, its first button. */
  private openStep(step: SchoolStep, element: RefObject<HTMLElement | null>) {
    this.setState({ step, companyMissing: false, savingFailed: false }, () =>
      element.current?.querySelector<HTMLElement>("input, button")?.focus(),
    );
  }

  /** Keep the name of the school as the visitor writes it and remove its error, which was about the previous name. */
  private readonly followSchoolName = (schoolName: string) => {
    this.setState({ schoolName, schoolNameError: undefined });
  };

  /** Mark that company, or unmark it if it was marked, and remove the error of a missing company. */
  private readonly toggleCompany = (company: RegisteredCompany) => {
    this.setState(({ markedCompanies }) => ({
      markedCompanies: markedCompanies.some(({ id }) => id === company.id)
        ? markedCompanies.filter(({ id }) => id !== company.id)
        : [...markedCompanies, company],
      companyMissing: false,
    }));
  };

  /** Create the school with the marked companies, unless a save is already on its way. Once created, the confirmation replaces the steps and the drawing keeps only the companies that were sent, even if the visitor changed the marks while waiting. If the name belongs to another school, the visitor goes back to the first step, with the error in the field, which gets the focus. If it is not created for any other reason, the page stays as the visitor left it, with an alert that saving failed. With no company marked, nothing is sent: the checklist asks for one and gets the focus. */
  private readonly saveSchool = async () => {
    if (this.isSaving) {
      return;
    }
    const { schoolName, markedCompanies } = this.state;
    if (markedCompanies.length === 0) {
      this.setState({ companyMissing: true, savingFailed: false }, () =>
        this.companyChecklist.current?.focusFirstCard(),
      );
      return;
    }
    this.setState({ savingFailed: false });
    this.isSaving = true;
    const result = await SchoolsApi.create({
      name: schoolName.trim(),
      company_ids: markedCompanies.map(({ id }) => id),
    });
    this.isSaving = false;
    if (result.status === "created") {
      this.setState({ createdSchool: result.school, markedCompanies });
    } else if (result.status === "nameTaken") {
      this.setState({ schoolNameError: "nameTaken" });
      this.openSchool();
    } else {
      this.setState({ savingFailed: true });
    }
  };

  /** Render the page of the simulation with the steps or with the confirmation, which hides the notice. The step the visitor is not on is only hidden, so that it keeps what they entered. The alert that saving failed shares a box with the buttons so that it takes no space while it is empty. */
  render() {
    const {
      step,
      schoolName,
      schoolNameError,
      markedCompanies,
      companyMissing,
      savingFailed,
      createdSchool,
    } = this.state;
    const {
      schoolHeading,
      schoolSteps,
      schoolBack,
      schoolSave,
      schoolSavingFailed,
      schoolCreated,
    } = this.copy;
    return (
      <SimulationPage
        heading={schoolHeading}
        noticeHidden={createdSchool !== undefined}
        drawing={
          <SchoolIllustration
            schoolName={createdSchool?.name ?? schoolName}
            companyNames={markedCompanies.map(({ name }) => name)}
          />
        }
      >
        {createdSchool ? (
          <SelectionConfirmation
            name={createdSchool.name}
            outcome={schoolCreated}
          />
        ) : (
          <>
            <NumberedSteps
              steps={SchoolStepOptions.IN_ORDER}
              names={schoolSteps}
              currentStep={step}
            />
            <div ref={this.schoolStep} hidden={step !== "school"}>
              <SchoolNameForm
                error={schoolNameError}
                onNameChange={this.followSchoolName}
                onSubmit={this.openCompanies}
              />
            </div>
            <div ref={this.companiesStep} hidden={step !== "companies"}>
              <CompanyChecklist
                ref={this.companyChecklist}
                markedIds={markedCompanies.map(({ id }) => id)}
                companyMissing={companyMissing}
                onToggle={this.toggleCompany}
              >
                <div className="mt-4.5">
                  <FailureAlert
                    message={savingFailed ? schoolSavingFailed : undefined}
                  />
                  <div className="flex gap-3">
                    <SecondaryButton type="button" onClick={this.goBack}>
                      {schoolBack}
                    </SecondaryButton>
                    <PrimaryButton type="button" onClick={this.saveSchool}>
                      {schoolSave}
                    </PrimaryButton>
                  </div>
                </div>
              </CompanyChecklist>
            </div>
          </>
        )}
      </SimulationPage>
    );
  }
}
