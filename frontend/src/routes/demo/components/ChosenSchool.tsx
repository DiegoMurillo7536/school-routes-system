import FailureAlert from "@/routes/demo/components/FailureAlert";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import { type ListedSchool } from "@/routes/demo/services/SchoolsApi";
import {
  type SavedStudent,
  StudentsApi,
} from "@/routes/demo/services/StudentsApi";
import { NameList } from "@/routes/demo/utils/NameList";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the content needs: the chosen school and whom to give its students once they are loaded. */
interface ChosenSchoolProps {
  school: ListedSchool;
  onStudentsLoaded: (school: ListedSchool, students: SavedStudent[]) => void;
}

/** The state of ChosenSchool: whether the students could not be loaded. */
interface ChosenSchoolState {
  loadingFailed: boolean;
}

/** What the card of the chosen school adds: its companies and the button to see its students. It is only on the page while the school is chosen. */
export default class ChosenSchool extends LocalizedComponent<
  ChosenSchoolProps,
  ChosenSchoolState
> {
  state: ChosenSchoolState = { loadingFailed: false };

  /** Whether the students are on their way. It is not state because a second press must see it at once. */
  private isLoading = false;

  /** Whether the component is on the page, because an answer that arrives later is about a school that is no longer chosen. */
  private isOnPage = false;

  /** Keep that the component is on the page. */
  componentDidMount() {
    this.isOnPage = true;
  }

  /** Keep that the component has left the page. */
  componentWillUnmount() {
    this.isOnPage = false;
  }

  /** Load the students of the school, unless they are already on their way, and pass them on or, if they cannot be loaded, say so. */
  private readonly loadStudents = async () => {
    if (this.isLoading) {
      return;
    }
    const { school, onStudentsLoaded } = this.props;
    this.setState({ loadingFailed: false });
    this.isLoading = true;
    const result = await StudentsApi.listNewest(school.id);
    this.isLoading = false;
    if (!this.isOnPage) {
      return;
    }
    if (result.status === "loaded") {
      onStudentsLoaded(school, result.items);
    } else {
      this.setState({ loadingFailed: true });
    }
  };

  /** Render the names of the companies, the alert that the students could not be loaded, which takes no space while it is empty, and the button to see them. */
  render() {
    const names = this.props.school.companies.map(({ name }) => name);
    const { schoolSteps, schoolSeeStudents, schoolStudentsFailed } = this.copy;
    return (
      <>
        <p className="mb-4">
          {`${schoolSteps.companies}: ${NameList.join(names, this.context.language)}`}
        </p>
        <FailureAlert
          message={this.state.loadingFailed ? schoolStudentsFailed : undefined}
        />
        <div className="flex flex-wrap gap-3">
          <div className="w-fit">
            <PrimaryButton type="button" onClick={this.loadStudents}>
              {schoolSeeStudents}
            </PrimaryButton>
          </div>
        </div>
      </>
    );
  }
}
