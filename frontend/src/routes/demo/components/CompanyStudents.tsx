import CompanyStudentsIllustration from "@/routes/demo/components/CompanyStudentsIllustration";
import LoadingFailure from "@/routes/demo/components/LoadingFailure";
import StudentFormUnavailable from "@/routes/demo/components/StudentFormUnavailable";
import StudentListPage from "@/routes/demo/components/StudentListPage";
import StudentRegistration from "@/routes/demo/components/StudentRegistration";
import { type RegisteredCompany } from "@/routes/demo/services/CompaniesApi";
import {
  type RouteOptions,
  RouteOptionsApi,
} from "@/routes/demo/services/RouteOptionsApi";
import { type SavedStudent } from "@/routes/demo/services/StudentsApi";
import {
  type DrawnStudent,
  DrawnStudents,
} from "@/routes/demo/utils/DrawnStudents";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the component needs: the company that the students belong to, its newest students, newest first, and what to do when the visitor wants to see its buses. */
interface CompanyStudentsProps {
  company: RegisteredCompany;
  loadedStudents: readonly SavedStudent[];
  onSeeBuses: () => void;
}

/** The page the visitor is on: the list, the form with the schools and the buses to choose from, the news that there are no schools, or the news that the schools and the buses could not be loaded. */
type CompanyStudentsView =
  | { page: "list" }
  | { page: "form"; options: RouteOptions }
  | { page: "noSchools" }
  | { page: "loadingFailed" };

/** The state of CompanyStudents: the newest students of the company, newest first, the page the visitor is on, and the name of the student they have just saved, or undefined if they have not. */
interface CompanyStudentsState {
  students: DrawnStudent[];
  view: CompanyStudentsView;
  savedName?: string;
}

/** Keeps the newest students of the company and shows either the page with all of them, where the visitor starts, or the form to register one in a bus of the company. */
export default class CompanyStudents extends LocalizedComponent<
  CompanyStudentsProps,
  CompanyStudentsState
> {
  state: CompanyStudentsState = {
    students: DrawnStudents.from(this.props.loadedStudents),
    view: { page: "list" },
  };

  /** Whether the schools and the buses are on their way. It is not state because a second press must see it at once. */
  private isLoading = false;

  /** Whether the component is on the page, because an answer that arrives later must not change it. */
  private isOnPage = false;

  /** Keep that the component is on the page. */
  componentDidMount() {
    this.isOnPage = true;
  }

  /** Keep that the component has left the page. */
  componentWillUnmount() {
    this.isOnPage = false;
  }

  /** Ask for the schools and the buses, unless they are already on their way, because they may have changed since the last time, and then open the form, which starts empty, or the page that says why there is none. Forget the student saved before, so that its message does not come back. */
  private readonly openForm = async () => {
    if (this.isLoading) {
      return;
    }
    this.isLoading = true;
    const result = await RouteOptionsApi.load(this.props.company.id);
    this.isLoading = false;
    if (this.isOnPage) {
      this.setState({
        view: CompanyStudents.viewFor(
          result.status === "loaded" ? result.options : undefined,
        ),
        savedName: undefined,
      });
    }
  };

  /** Return the page to show with those schools and buses, or without them if they could not be loaded. */
  private static viewFor(options?: RouteOptions): CompanyStudentsView {
    if (!options) {
      return { page: "loadingFailed" };
    }
    return options.schools.length === 0
      ? { page: "noSchools" }
      : { page: "form", options };
  }

  /** Go back to the students, unless the schools and the buses are on their way, because they will replace the page. */
  private readonly showList = () => {
    if (!this.isLoading) {
      this.setState({ view: { page: "list" } });
    }
  };

  /** Put the student just saved, with the look it had on the card, before the others and show the newest ones. */
  private readonly addStudent = (student: SavedStudent) => {
    this.setState(({ students }) => ({
      students: DrawnStudents.withNewest(students, student),
      view: { page: "list" },
      savedName: student.name,
    }));
  };

  /** Render the drawing of the bus of the newest student with all of them. */
  private renderDrawing() {
    return (
      <CompanyStudentsIllustration
        companyName={this.props.company.name}
        students={this.state.students}
      />
    );
  }

  /** Render the page that says that no school works with the company. */
  private renderNoSchools() {
    const { studentNoSchoolsHeading, studentNoSchoolsText } = this.copy;
    return (
      <StudentFormUnavailable
        key="noSchools"
        heading={studentNoSchoolsHeading(this.props.company.name)}
        drawing={this.renderDrawing()}
        onBack={this.showList}
      >
        <p className="mt-6 text-lg leading-normal text-slate-700">
          {studentNoSchoolsText}
        </p>
      </StudentFormUnavailable>
    );
  }

  /** Render the page that offers to load the schools and the buses again. */
  private renderLoadingFailed() {
    const { studentHeading, studentOptionsFailed } = this.copy;
    return (
      <StudentFormUnavailable
        key="loadingFailed"
        heading={studentHeading(this.props.company.name)}
        drawing={this.renderDrawing()}
        onBack={this.showList}
      >
        <LoadingFailure
          message={studentOptionsFailed}
          onRetry={this.openForm}
        />
      </StudentFormUnavailable>
    );
  }

  /** Render the page the visitor is on. */
  render() {
    const { company, onSeeBuses } = this.props;
    const { students, view, savedName } = this.state;
    switch (view.page) {
      case "form":
        return (
          <StudentRegistration
            owner={company}
            routeOptions={view.options}
            look={DrawnStudents.nextLook(students)}
            onSaved={this.addStudent}
            onLater={this.showList}
          />
        );
      case "noSchools":
        return this.renderNoSchools();
      case "loadingFailed":
        return this.renderLoadingFailed();
      case "list":
        return (
          <StudentListPage
            ownerName={company.name}
            students={students}
            drawing={this.renderDrawing()}
            savedName={savedName}
            onRegister={this.openForm}
            onSeeBuses={onSeeBuses}
          />
        );
    }
  }
}
