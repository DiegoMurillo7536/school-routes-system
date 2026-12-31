import { createRef, type SubmitEvent } from "react";
import FailureAlert from "@/routes/demo/components/FailureAlert";
import FakeDataButton from "@/routes/demo/components/FakeDataButton";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import StudentCardIllustration from "@/routes/demo/components/StudentCardIllustration";
import StudentFieldGroup from "@/routes/demo/components/StudentFieldGroup";
import StudentRouteGroup from "@/routes/demo/components/StudentRouteGroup";
import {
  StudentFormOptions,
  type StudentLook,
} from "@/routes/demo/constants";
import {
  type ChosenRoute,
  type RouteOptions,
} from "@/routes/demo/services/RouteOptionsApi";
import {
  type SavedStudent,
  type StudentData,
  StudentsApi,
} from "@/routes/demo/services/StudentsApi";
import { FakeData } from "@/routes/demo/utils/FakeData";
import { FakeStudent } from "@/routes/demo/utils/FakeStudent";
import {
  type StudentFieldErrors,
  StudentFieldRules,
  type StudentFieldValues,
} from "@/routes/demo/utils/StudentFieldRules";
import { type StudentFieldName, type StudentShift } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page needs: the school or the company that registers the student, for a company also the schools and the buses to choose from, the look of the student on the card, whom to give the student once it is saved, and what to do when the visitor leaves it for later. */
interface StudentRegistrationProps {
  owner: { id: number; name: string };
  routeOptions?: RouteOptions;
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
  /** The school and the bus that a company has chosen so far. It stays empty for a school. */
  route: Partial<ChosenRoute>;
  /** Whether the last save failed for a reason that is not about a field. */
  savingFailed: boolean;
}

/** The page to register a student of a school or of a company, with its parent, in one form. For a company, the form starts with the school and the bus. */
export default class StudentRegistration extends LocalizedComponent<
  StudentRegistrationProps,
  StudentRegistrationState
> {
  state: StudentRegistrationState = {
    values: {},
    fieldErrors: {},
    route: {},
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

  /** Keep the school or the bus the visitor chose and remove the error of that field. */
  private readonly chooseRoute = (chosen: Partial<ChosenRoute>) => {
    this.setState(({ route, fieldErrors }) => ({
      route: { ...route, ...chosen },
      fieldErrors: {
        ...fieldErrors,
        school: chosen.school ? undefined : fieldErrors.school,
        bus: chosen.bus ? undefined : fieldErrors.bus,
      },
    }));
  };

  /** Return one of the schools and one of the buses at random, or nothing if there are none to choose from. */
  private fakeRoute(): Partial<ChosenRoute> {
    const { routeOptions } = this.props;
    return routeOptions
      ? {
          school: FakeData.oneOf(routeOptions.schools),
          bus: FakeData.oneOf(routeOptions.buses),
        }
      : {};
  }

  /** Replace what the form holds with the data of a fake student, without errors or the alert of a failed save. Do nothing while a save is on its way, because its answer is about the data it was sent with. */
  private readonly fillWithFakeData = () => {
    if (!this.isSaving) {
      this.setState({
        ...FakeStudent.create(),
        route: this.fakeRoute(),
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

  /** Save the student with its parent without reloading the page, unless a save is already on its way. If a field breaks the rules, nothing is sent and each rejected field says why. Once saved, the parent component gets the student. If a value belongs to another student, or the school or the bus is no longer of the company, its field says so. If it is not saved for any other reason, the form stays as the visitor left it, with an alert that saving failed. */
  private readonly saveStudent = async (
    event: SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (this.isSaving) {
      return;
    }
    const { owner, routeOptions, onSaved } = this.props;
    const { values, shift, route } = this.state;
    const fieldErrors = {
      ...StudentFieldRules.check(values, shift),
      ...(routeOptions && StudentFieldRules.checkRoute(route)),
    };
    this.showErrors(fieldErrors);
    if (!shift || StudentFieldRules.firstRejected(fieldErrors)) {
      return;
    }
    const data = this.studentData(shift);
    const { school, bus } = route;
    this.isSaving = true;
    const result =
      school && bus
        ? await StudentsApi.saveInCompany(owner.id, data, { school, bus })
        : await StudentsApi.save(owner.id, data);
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

  /** Render the card of the student with what the visitor has entered so far. */
  private renderDrawing() {
    const { owner, routeOptions, look } = this.props;
    const { values, shift, route } = this.state;
    return (
      <StudentCardIllustration
        schoolName={routeOptions ? (route.school?.name ?? "") : owner.name}
        busLine={routeOptions && { bus: route.bus }}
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
    const { owner, routeOptions } = this.props;
    const { values, fieldErrors, shift, route } = this.state;
    const { busLater, studentHeading, studentSave, studentSavingFailed } =
      this.copy;
    return (
      <SimulationPage
        ref={this.page}
        heading={studentHeading(owner.name)}
        drawing={this.renderDrawing()}
      >
        <FakeDataButton onFill={this.fillWithFakeData} side="left" />
        <form onSubmit={this.saveStudent} className="mt-6 flex flex-col gap-5">
          {routeOptions && (
            <StudentRouteGroup
              options={routeOptions}
              route={route}
              fieldErrors={fieldErrors}
              onChoose={this.chooseRoute}
            />
          )}
          {StudentFormOptions.GROUPS.map((group) => (
            <StudentFieldGroup
              key={group}
              group={group}
              values={values}
              fieldErrors={fieldErrors}
              shift={shift}
              onFieldChange={this.changeField}
              onShiftChoose={this.chooseShift}
            />
          ))}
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
