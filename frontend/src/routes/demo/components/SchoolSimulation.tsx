import { createRef, type RefObject, type SubmitEvent } from "react";
import CompanyChecklist from "@/routes/demo/components/CompanyChecklist";
import FailureAlert from "@/routes/demo/components/FailureAlert";
import NumberedSteps from "@/routes/demo/components/NumberedSteps";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SchoolChoice from "@/routes/demo/components/SchoolChoice";
import SchoolIllustration from "@/routes/demo/components/SchoolIllustration";
import SchoolNameForm from "@/routes/demo/components/SchoolNameForm";
import SchoolStudents from "@/routes/demo/components/SchoolStudents";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import TaskSwitch from "@/routes/demo/components/TaskSwitch";
import {
  SchoolNameLimit,
  SchoolStepOptions,
  SelectionTaskOptions,
} from "@/routes/demo/constants";
import { type RegisteredCompany } from "@/routes/demo/services/CompaniesApi";
import {
  type CreatedSchool,
  type ListedSchool,
  SchoolsApi,
} from "@/routes/demo/services/SchoolsApi";
import { type SavedStudent } from "@/routes/demo/services/StudentsApi";
import { CompanyMarks } from "@/routes/demo/utils/CompanyMarks";
import {
  type FieldErrorReason,
  RequiredTextRules,
} from "@/routes/demo/utils/RequiredTextRules";
import { type SchoolStep, type SelectionTask } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** The state of SchoolSimulation. */
interface SchoolSimulationState {
  /** Whether the visitor is creating a school or choosing an existing one. */
  task: SelectionTask;
  /** The step to create a school the visitor is on. */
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
  /** The school chosen in the list, with the companies to draw, which are the marked ones while the visitor changes them, or undefined while none is. */
  chosenSchool?: ListedSchool;
  /** The school whose students replace the page, or undefined until one is created or the visitor asks to see the students of the chosen one. */
  selectedSchool?: CreatedSchool;
  /** The newest students of the selected school, newest first, or undefined if it has just been created. */
  loadedStudents?: SavedStudent[];
}

/** The simulation of a school: the page of a simulation with the switch between creating a fake school, in steps, first its name and then the companies that work with it, and choosing an existing one, beside a drawing of the school with the name of each of its companies on its own bus. Once a school is created or the students of the chosen one are loaded, the pages of its students replace the whole page. */
export default class SchoolSimulation extends LocalizedComponent<
  object,
  SchoolSimulationState
> {
  state: SchoolSimulationState = {
    task: SelectionTaskOptions.DEFAULT,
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

  /** Change to the task the visitor chose, with no school chosen in the list. Pressing the current task again changes nothing. */
  private readonly changeTask = (task: SelectionTask) => {
    if (task !== this.state.task) {
      this.setState({ task, chosenSchool: undefined });
    }
  };

  /** Change to creating a school, with the focus on the field of its name. */
  private readonly openCreation = () => {
    this.changeTask("register");
    this.openSchool();
  };

  /** Keep the school the visitor chose in the list, to open its card and draw it. It comes again each time its companies change. */
  private readonly chooseSchool = (chosenSchool: ListedSchool) => {
    this.setState({ chosenSchool });
  };

  /** Show the students of the school chosen in the list. */
  private readonly showStudents = (
    selectedSchool: CreatedSchool,
    loadedStudents: SavedStudent[],
  ) => {
    this.setState({ selectedSchool, loadedStudents });
  };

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
      markedCompanies: CompanyMarks.toggle(markedCompanies, company),
      companyMissing: false,
    }));
  };

  /** Create the school with the marked companies, unless a save is already on its way. Once created, the pages of its students replace this one. If the name belongs to another school, the visitor goes back to the first step, with the error in the field, which gets the focus. If it is not created for any other reason, the page stays as the visitor left it, with an alert that saving failed. With no company marked, nothing is sent: the checklist asks for one and gets the focus. */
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
      this.setState({ selectedSchool: result.school });
    } else if (result.status === "nameTaken") {
      this.setState({ schoolNameError: "nameTaken" });
      this.openSchool();
    } else {
      this.setState({ savingFailed: true });
    }
  };

  /** Render the drawing of the school that the visitor is creating or, while they choose an existing one, of the chosen one, which has the default name and no buses until there is one. */
  private renderDrawing() {
    const { task, schoolName, markedCompanies, chosenSchool } = this.state;
    const { name, companies } =
      task === "register"
        ? { name: schoolName, companies: markedCompanies }
        : (chosenSchool ?? { name: "", companies: [] });
    return (
      <SchoolIllustration
        schoolName={name}
        companyNames={companies.map((company) => company.name)}
      />
    );
  }

  /** Render the page of the simulation with the switch, which is only in the first step, and the steps or the list of schools or, once there is a selected school, the pages of its students. The steps the visitor is not on are only hidden, so that they keep what the visitor entered. The list is only on the page while its task is open, so that it loads again each time. The alert that saving failed shares a box with the buttons so that it takes no space while it is empty. */
  render() {
    const {
      task,
      step,
      chosenSchool,
      schoolNameError,
      markedCompanies,
      companyMissing,
      savingFailed,
      selectedSchool,
      loadedStudents,
    } = this.state;
    if (selectedSchool) {
      return (
        <SchoolStudents
          school={selectedSchool}
          loadedStudents={loadedStudents}
        />
      );
    }
    const creating = task === "register";
    const {
      schoolHeading,
      schoolTaskSwitchName,
      schoolTasks,
      schoolSteps,
      schoolBack,
      schoolSave,
      schoolSavingFailed,
    } = this.copy;
    return (
      <SimulationPage
        heading={schoolHeading}
        drawing={this.renderDrawing()}
      >
        {creating && (
          <NumberedSteps
            steps={SchoolStepOptions.IN_ORDER}
            names={schoolSteps}
            currentStep={step}
          />
        )}
        {step === "school" && (
          <TaskSwitch
            name={schoolTaskSwitchName}
            labels={schoolTasks}
            task={task}
            onTaskChange={this.changeTask}
          />
        )}
        {!creating && (
          <SchoolChoice
            chosenSchool={chosenSchool}
            onChoose={this.chooseSchool}
            onStudentsLoaded={this.showStudents}
            onCreate={this.openCreation}
          />
        )}
        <div
          ref={this.schoolStep}
          hidden={!creating || step !== "school"}
        >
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
      </SimulationPage>
    );
  }
}
