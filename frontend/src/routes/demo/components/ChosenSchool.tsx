import { createRef } from "react";
import FailureAlert from "@/routes/demo/components/FailureAlert";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SchoolCompanies from "@/routes/demo/components/SchoolCompanies";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import { type LocatedCompany } from "@/routes/demo/services/CompaniesApi";
import { type ListedSchool } from "@/routes/demo/services/SchoolsApi";
import {
  type SavedStudent,
  StudentsApi,
} from "@/routes/demo/services/StudentsApi";
import { NameList } from "@/routes/demo/utils/NameList";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the content needs: the chosen school with its saved companies, the marked ones, whom to tell when the marks change, when a save of the companies starts or ends and when they are saved, and whom to give its students once they are loaded. */
interface ChosenSchoolProps {
  school: ListedSchool;
  markedCompanies: readonly LocatedCompany[];
  onMark: (companies: LocatedCompany[]) => void;
  onSavingChange: (saving: boolean) => void;
  onCompaniesSaved: (companies: LocatedCompany[]) => void;
  onStudentsLoaded: (school: ListedSchool, students: SavedStudent[]) => void;
}

/** The state of ChosenSchool: whether the students could not be loaded, whether the visitor is changing the companies, and whether they have just saved them. */
interface ChosenSchoolState {
  loadingFailed: boolean;
  changing: boolean;
  companiesSaved: boolean;
}

/** What the card of the chosen school adds: its companies, with the way to change them, and the button to see its students. It is only on the page while the school is chosen. */
export default class ChosenSchool extends LocalizedComponent<
  ChosenSchoolProps,
  ChosenSchoolState
> {
  state: ChosenSchoolState = {
    loadingFailed: false,
    changing: false,
    companiesSaved: false,
  };

  /** The box of the button that changes the companies, to move the focus to it. */
  private readonly changeBox = createRef<HTMLDivElement>();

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

  /** Open the checklist, without the messages about what was done before, unless the students are on their way, because they will replace the page. */
  private readonly openChecklist = () => {
    if (!this.isLoading) {
      this.setState({
        changing: true,
        loadingFailed: false,
        companiesSaved: false,
      });
    }
  };

  /** Close the checklist, and give the keyboard focus back to the button that opened it. */
  private closeChecklist(companiesSaved: boolean) {
    this.setState({ changing: false, companiesSaved }, () =>
      this.changeBox.current?.querySelector("button")?.focus(),
    );
  }

  /** Bring back the marks of the saved companies and close the checklist. */
  private readonly cancelChange = () => {
    const { school, onMark } = this.props;
    onMark(school.companies);
    this.closeChecklist(false);
  };

  /** Pass on the companies that the server saved and close the checklist. */
  private readonly finishChange = (companies: LocatedCompany[]) => {
    this.props.onCompaniesSaved(companies);
    this.closeChecklist(true);
  };

  /** Render the checklist while the visitor changes the companies. Otherwise, render the message that they were saved, if they were, their names, the alert that the students could not be loaded, which takes no space while it is empty, and the buttons to see the students and to change the companies. */
  render() {
    const { school, markedCompanies, onMark, onSavingChange } = this.props;
    const { changing, companiesSaved, loadingFailed } = this.state;
    if (changing) {
      return (
        <SchoolCompanies
          school={school}
          markedCompanies={markedCompanies}
          onMark={onMark}
          onSavingChange={onSavingChange}
          onSaved={this.finishChange}
          onCancel={this.cancelChange}
        />
      );
    }
    const names = school.companies.map(({ name }) => name);
    const {
      schoolSteps,
      schoolSeeStudents,
      schoolStudentsFailed,
      schoolChangeCompanies,
      schoolCompaniesSaved,
    } = this.copy;
    return (
      <>
        {companiesSaved && (
          <p role="status" className="mb-2 text-base text-brand-950">
            {schoolCompaniesSaved(school.name)}
          </p>
        )}
        <p className="mb-4">
          {`${schoolSteps.companies}: ${NameList.join(names, this.context.language)}`}
        </p>
        <FailureAlert
          message={loadingFailed ? schoolStudentsFailed : undefined}
        />
        <div className="flex flex-wrap gap-3">
          <div className="w-fit">
            <PrimaryButton type="button" onClick={this.loadStudents}>
              {schoolSeeStudents}
            </PrimaryButton>
          </div>
          <div ref={this.changeBox}>
            <SecondaryButton type="button" onClick={this.openChecklist}>
              {schoolChangeCompanies}
            </SecondaryButton>
          </div>
        </div>
      </>
    );
  }
}
