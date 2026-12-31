import FailureAlert from "@/routes/demo/components/FailureAlert";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import {
  type SavedStudent,
  StudentsApi,
} from "@/routes/demo/services/StudentsApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the buttons need: the id of the company, what to do when the visitor wants to register a bus, and whom to give the students of the company once they are loaded. */
interface BusListActionsProps {
  companyId: number;
  onRegister: () => void;
  onStudentsLoaded: (students: SavedStudent[]) => void;
}

/** The state of BusListActions: whether the students could not be loaded. */
interface BusListActionsState {
  loadingFailed: boolean;
}

/** The buttons below the buses of a company: to register another one and to see the students. */
export default class BusListActions extends LocalizedComponent<
  BusListActionsProps,
  BusListActionsState
> {
  state: BusListActionsState = { loadingFailed: false };

  /** Whether the students are on their way. It is not state because a second press must see it at once. */
  private isLoading = false;

  /** Whether the component is on the page, because an answer that arrives later must not replace the page that the visitor opened. */
  private isOnPage = false;

  /** Keep that the component is on the page. */
  componentDidMount() {
    this.isOnPage = true;
  }

  /** Keep that the component has left the page. */
  componentWillUnmount() {
    this.isOnPage = false;
  }

  /** Load the students of the company, unless they are already on their way, and pass them on or, if they cannot be loaded, say so. */
  private readonly loadStudents = async () => {
    if (this.isLoading) {
      return;
    }
    const { companyId, onStudentsLoaded } = this.props;
    this.setState({ loadingFailed: false });
    this.isLoading = true;
    const result = await StudentsApi.listNewestOfCompany(companyId);
    this.isLoading = false;
    if (!this.isOnPage) {
      return;
    }
    if (result.status === "loaded") {
      onStudentsLoaded(result.items);
    } else {
      this.setState({ loadingFailed: true });
    }
  };

  /** Render the alert that the students could not be loaded, which takes no space while it is empty, above the buttons, which fill their rows on phones and are as wide as their labels on wider screens. */
  render() {
    const { busRegisterAnother, studentsLoadingFailed, studentsSee } =
      this.copy;
    return (
      <div className="mt-6">
        <FailureAlert
          message={
            this.state.loadingFailed ? studentsLoadingFailed : undefined
          }
        />
        <div className="flex flex-wrap gap-3 sm:w-fit">
          <div className="grow">
            <PrimaryButton type="button" onClick={this.props.onRegister}>
              {busRegisterAnother}
            </PrimaryButton>
          </div>
          <div className="flex grow *:grow">
            <SecondaryButton type="button" onClick={this.loadStudents}>
              {studentsSee}
            </SecondaryButton>
          </div>
        </div>
      </div>
    );
  }
}
