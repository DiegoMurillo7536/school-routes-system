import { createRef, type SubmitEvent } from "react";
import DemoTextField from "@/routes/demo/components/DemoTextField";
import FailureAlert from "@/routes/demo/components/FailureAlert";
import FakeDataButton from "@/routes/demo/components/FakeDataButton";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import StudentCardIllustration from "@/routes/demo/components/StudentCardIllustration";
import StudentShiftField from "@/routes/demo/components/StudentShiftField";
import {
  StudentFieldLimits,
  StudentFormOptions,
  type StudentLook,
} from "@/routes/demo/constants";
import { type CreatedSchool } from "@/routes/demo/services/SchoolsApi";
import {
  type SavedStudent,
  type StudentData,
  StudentsApi,
} from "@/routes/demo/services/StudentsApi";
import { FakeStudent } from "@/routes/demo/utils/FakeStudent";
import { RequiredTextRules } from "@/routes/demo/utils/RequiredTextRules";
import {
  type StudentFieldErrors,
  StudentFieldRules,
  type StudentFieldValues,
} from "@/routes/demo/utils/StudentFieldRules";
import {
  type StudentFieldName,
  type StudentGroup,
  type StudentShift,
} from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page needs: the school that the student belongs to, the look of the student on the card, whom to give the student once it is saved, and what to do when the visitor leaves it for later. */
interface StudentRegistrationProps {
  school: CreatedSchool;
  look: StudentLook;
  onSaved: (student: SavedStudent) => void;
  onLater: () => void;
}

/** The state of StudentRegistration. */
interface StudentRegistrationState {
  /** What each text field holds. */
  values: StudentFieldValues;
  /** Why each rejected field was rejected. It holds the reasons and not their texts, so the errors follow the language of the page. */
  fieldErrors: StudentFieldErrors;
  /** The chosen schedule, or undefined until the visitor chooses one. */
  shift?: StudentShift;
  /** Whether the last save failed for a reason that is not about a field. */
  savingFailed: boolean;
}

/** The page to register a student of the school, with its parent, in one form. */
export default class StudentRegistration extends LocalizedComponent<
  StudentRegistrationProps,
  StudentRegistrationState
> {
  state: StudentRegistrationState = {
    values: {},
    fieldErrors: {},
    savingFailed: false,
  };

  /** The page, to move the focus to its title. */
  private readonly page = createRef<SimulationPage>();

  /** Whether a save is waiting for the server's answer. It is not state because a second press must see it at once. */
  private isSaving = false;

  /** Move the keyboard focus to the title, because this page replaces the one with the button that the visitor pressed to open it. */
  componentDidMount() {
    this.page.current?.focusTitle();
  }

  /** Keep what a text field holds and remove its error, which was about its previous value. */
  private readonly changeField = (name: StudentFieldName, value: string) => {
    this.setState(({ values, fieldErrors }) => ({
      values: { ...values, [name]: value },
      fieldErrors: { ...fieldErrors, [name]: undefined },
    }));
  };

  /** Keep the schedule the visitor chose and remove the error that asked for one. */
  private readonly chooseShift = (shift: StudentShift) => {
    this.setState(({ fieldErrors }) => ({
      shift,
      fieldErrors: { ...fieldErrors, "student.shift": undefined },
    }));
  };

  /** Replace what the form holds with the data of a fake student, without errors or the alert of a failed save. Do nothing while a save is on its way, because its answer is about the data it was sent with. */
  private readonly fillWithFakeData = () => {
    if (!this.isSaving) {
      this.setState({
        ...FakeStudent.create(),
        fieldErrors: {},
        savingFailed: false,
      });
    }
  };

  /** Leave the student for later, unless a save is on its way, because the student may already be saved. */
  private readonly leaveForLater = () => {
    if (!this.isSaving) {
      this.props.onLater();
    }
  };

  /** Save the student with its parent without reloading the page, unless a save is already on its way. If a field breaks the rules, nothing is sent and each rejected field says why. Once saved, the parent component gets the student. If a value belongs to another student, its field says so. If it is not saved for any other reason, the form stays as the visitor left it, with an alert that saving failed. */
  private readonly saveStudent = async (
    event: SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (this.isSaving) {
      return;
    }
    const { values, shift } = this.state;
    const fieldErrors = StudentFieldRules.check(values, shift);
    this.showErrors(fieldErrors);
    if (!shift || StudentFieldRules.firstRejected(fieldErrors)) {
      return;
    }
    const { school, onSaved } = this.props;
    this.isSaving = true;
    const result = await StudentsApi.save(school.id, this.studentData(shift));
    this.isSaving = false;
    if (result.status === "saved") {
      onSaved(result.student);
    } else if (result.status === "fieldTaken") {
      this.showErrors({ [result.field]: "taken" });
    } else {
      this.setState({ savingFailed: true });
    }
  };

  /** Show only those errors, without the alert of a failed save, and move the keyboard focus to the first rejected field, if there is one. */
  private showErrors(fieldErrors: StudentFieldErrors) {
    this.setState({ fieldErrors, savingFailed: false }, () => {
      const field = StudentFieldRules.firstRejected(fieldErrors);
      if (field) {
        document.getElementById(field)?.focus();
      }
    });
  }

  /** Return what the visitor entered, without outer spaces, in the shape the server expects. */
  private studentData(shift: StudentShift): StudentData {
    const { values } = this.state;
    /** Return the trimmed text of one field. */
    const valueOf = (name: StudentFieldName) =>
      StudentFieldRules.textOf(name, values);
    return {
      student: {
        name: valueOf("student.name"),
        document: valueOf("student.document"),
        course: valueOf("student.course"),
        shift,
      },
      parent: {
        name: valueOf("parent.name"),
        phone: valueOf("parent.phone"),
        document: valueOf("parent.document"),
      },
    };
  }

  /** Return the text of a field's error in the language of the page, or undefined if the field has none. */
  private errorText(name: StudentFieldName) {
    const reason = this.state.fieldErrors[name];
    if (reason === "taken") {
      const takenTexts: Partial<Record<StudentFieldName, string>> =
        this.copy.studentFieldsTaken;
      return takenTexts[name];
    }
    return (
      reason &&
      RequiredTextRules.errorText(
        reason,
        StudentFieldLimits.MAX_CHARACTERS[name],
        this.copy,
      )
    );
  }

  /** Render the fields of one group in a tinted box below its title, in two columns on wide screens, where the first one takes a whole row, and, for the student, the schedules. The title floats because a legend that does not is placed over the edge of the box. */
  private renderGroup(group: StudentGroup) {
    const { values, fieldErrors, shift } = this.state;
    const { studentGroups, studentFields } = this.copy;
    return (
      <fieldset
        key={group}
        className="min-w-0 rounded-card bg-brand-50 p-4 sm:p-6"
      >
        <legend className="float-left w-full pb-4 font-display text-xl font-semibold text-brand-950">
          {studentGroups[group]}
        </legend>
        <div className="clear-both flex flex-col gap-4.5">
          <div className="grid gap-4.5 sm:grid-cols-2 sm:gap-4 sm:[&>:first-child]:col-span-2">
            {StudentFormOptions.FIELDS[group].map((name) => (
              <DemoTextField
                key={name}
                name={name}
                copy={studentFields[name]}
                value={values[name] ?? ""}
                error={this.errorText(name)}
                onValueChange={(value) => this.changeField(name, value)}
              />
            ))}
          </div>
          {group === "student" && (
            <StudentShiftField
              chosenShift={shift}
              shiftMissing={fieldErrors["student.shift"] !== undefined}
              onChoose={this.chooseShift}
            />
          )}
        </div>
      </fieldset>
    );
  }

  /** Render the card of the student with what the visitor has entered so far. */
  private renderDrawing() {
    const { school, look } = this.props;
    const { values, shift } = this.state;
    return (
      <StudentCardIllustration
        schoolName={school.name}
        look={look}
        studentName={values["student.name"] ?? ""}
        course={values["student.course"] ?? ""}
        shift={shift}
        parentName={values["parent.name"] ?? ""}
      />
    );
  }

  /** Render the page of the simulation with the button to fill the form with fake data and the form beside the card of the student. The buttons of the form are as wide as their labels on wide screens; on phones, those that do not fit in the row go to the next one and each row is filled. The alert that saving failed shares a box with them so that it takes no space while it is empty. */
  render() {
    const { busLater, studentHeading, studentSave, studentSavingFailed } =
      this.copy;
    return (
      <SimulationPage
        ref={this.page}
        heading={studentHeading(this.props.school.name)}
        drawing={this.renderDrawing()}
      >
        <FakeDataButton onFill={this.fillWithFakeData} side="left" />
        <form onSubmit={this.saveStudent} className="mt-6 flex flex-col gap-5">
          {StudentFormOptions.GROUPS.map((group) => this.renderGroup(group))}
          <div>
            <FailureAlert
              message={
                this.state.savingFailed ? studentSavingFailed : undefined
              }
            />
            <div className="flex flex-wrap gap-3 sm:w-fit">
              <div className="grow">
                <PrimaryButton type="submit">{studentSave}</PrimaryButton>
              </div>
              <div className="flex grow *:grow">
                <SecondaryButton type="button" onClick={this.leaveForLater}>
                  {busLater}
                </SecondaryButton>
              </div>
            </div>
          </div>
        </form>
      </SimulationPage>
    );
  }
}
