import { createRef, type RefObject, type SubmitEvent } from "react";
import CompanyChecklist from "@/routes/demo/components/CompanyChecklist";
import DemoTextField from "@/routes/demo/components/DemoTextField";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SchoolIllustration from "@/routes/demo/components/SchoolIllustration";
import SchoolSteps from "@/routes/demo/components/SchoolSteps";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import SelectionConfirmation from "@/routes/demo/components/SelectionConfirmation";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import { SchoolNameLimit, SchoolStepOptions } from "@/routes/demo/constants";
import {
  type CreatedSchool,
  SchoolsApi,
} from "@/routes/demo/services/SchoolsApi";
import {
  RequiredTextRules,
  type TextErrorReason,
} from "@/routes/demo/utils/RequiredTextRules";
import { type SchoolStep } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** The state of SchoolSimulation: the step the visitor is on, the name in its field, why that name was rejected, by the rules or by the server, or undefined if it was not, the ids of the marked companies in the order they were marked, whether they tried to save the school with none marked, and the school as the server saved it, or undefined until it is created. */
interface SchoolSimulationState {
  step: SchoolStep;
  schoolName: string;
  schoolNameError?: TextErrorReason | "nameTaken";
  markedCompanyIds: number[];
  companyMissing: boolean;
  createdSchool?: CreatedSchool;
}

/** The simulation of a school: the page of a simulation with the steps to create a fake school, first its name and then the companies that work with it, replaced by a confirmation once it is created, beside a drawing of the school with a bus for each marked company. */
export default class SchoolSimulation extends LocalizedComponent<
  object,
  SchoolSimulationState
> {
  state: SchoolSimulationState = {
    step: SchoolStepOptions.DEFAULT,
    schoolName: "",
    markedCompanyIds: [],
    companyMissing: false,
  };

  /** The step to name the school, to move the focus to it. */
  private readonly schoolStep = createRef<HTMLFormElement>();

  /** The step to mark the companies, to move the focus to it. */
  private readonly companiesStep = createRef<HTMLDivElement>();

  /** The checklist of the companies, to move the focus to its first card. */
  private readonly companyChecklist = createRef<CompanyChecklist>();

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

  /** Show that step without the error of a missing company and, once it is no longer hidden, move the keyboard focus to its first field or, if it has none, its first button. */
  private openStep(step: SchoolStep, element: RefObject<HTMLElement | null>) {
    this.setState({ step, companyMissing: false }, () =>
      element.current?.querySelector<HTMLElement>("input, button")?.focus(),
    );
  }

  /** Keep the name of the school as the visitor writes it and remove its error, which was about the previous name. */
  private readonly followSchoolName = (schoolName: string) => {
    this.setState({ schoolName, schoolNameError: undefined });
  };

  /** Mark the company with that id, or unmark it if it was marked, and remove the error of a missing company. */
  private readonly toggleCompany = (companyId: number) => {
    this.setState(({ markedCompanyIds }) => ({
      markedCompanyIds: markedCompanyIds.includes(companyId)
        ? markedCompanyIds.filter((id) => id !== companyId)
        : [...markedCompanyIds, companyId],
      companyMissing: false,
    }));
  };

  /** Create the school with the marked companies, which replaces the steps with the confirmation. If the name belongs to another school, the visitor goes back to the first step, with the error in the field, which gets the focus. If it is not created for any other reason, the page stays as the visitor left it. With no company marked, nothing is sent: the checklist asks for one and gets the focus. */
  private readonly saveSchool = async () => {
    const { schoolName, markedCompanyIds } = this.state;
    if (markedCompanyIds.length === 0) {
      this.setState({ companyMissing: true }, () =>
        this.companyChecklist.current?.focusFirstCard(),
      );
      return;
    }
    const result = await SchoolsApi.create({
      name: schoolName.trim(),
      company_ids: markedCompanyIds,
    });
    if (result.status === "created") {
      this.setState({ createdSchool: result.school });
    } else if (result.status === "nameTaken") {
      this.setState({ schoolNameError: "nameTaken" });
      this.openSchool();
    }
  };

  /** Return the text of the error of the name in the language of the page, or undefined if it has none. */
  private schoolNameErrorText() {
    const { schoolNameError } = this.state;
    if (schoolNameError === "nameTaken") {
      return this.copy.schoolNameTaken;
    }
    return (
      schoolNameError &&
      RequiredTextRules.errorText(
        schoolNameError,
        SchoolNameLimit.MAX_CHARACTERS,
        this.copy,
      )
    );
  }

  /** Render the page of the simulation with the steps or with the confirmation, which hides the notice. The step the visitor is not on is only hidden, so that it keeps what they entered. */
  render() {
    const {
      step,
      schoolName,
      markedCompanyIds,
      companyMissing,
      createdSchool,
    } = this.state;
    const {
      schoolHeading,
      schoolNameField,
      schoolContinue,
      schoolBack,
      schoolSave,
      schoolCreated,
    } = this.copy;
    return (
      <SimulationPage
        heading={schoolHeading}
        noticeHidden={createdSchool !== undefined}
        drawing={
          <SchoolIllustration
            schoolName={createdSchool?.name ?? schoolName}
            companyCount={markedCompanyIds.length}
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
            <SchoolSteps currentStep={step} />
            <form
              ref={this.schoolStep}
              hidden={step !== "school"}
              onSubmit={this.openCompanies}
              className="mt-6 flex flex-col gap-4.5"
            >
              <DemoTextField
                name="schoolName"
                copy={schoolNameField}
                error={this.schoolNameErrorText()}
                onValueChange={this.followSchoolName}
              />
              <PrimaryButton type="submit">{schoolContinue}</PrimaryButton>
            </form>
            <div ref={this.companiesStep} hidden={step !== "companies"}>
              <CompanyChecklist
                ref={this.companyChecklist}
                markedIds={markedCompanyIds}
                companyMissing={companyMissing}
                onToggle={this.toggleCompany}
              >
                <div className="mt-4.5 flex gap-3">
                  <SecondaryButton type="button" onClick={this.openSchool}>
                    {schoolBack}
                  </SecondaryButton>
                  <PrimaryButton type="button" onClick={this.saveSchool}>
                    {schoolSave}
                  </PrimaryButton>
                </div>
              </CompanyChecklist>
            </div>
          </>
        )}
      </SimulationPage>
    );
  }
}
