import { createRef } from "react";
import NoStudents from "@/routes/demo/components/NoStudents";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SavedMessage from "@/routes/demo/components/SavedMessage";
import SchoolStudentsIllustration from "@/routes/demo/components/SchoolStudentsIllustration";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import StudentCard, {
  type DrawnStudent,
} from "@/routes/demo/components/StudentCard";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page needs: the name of the school, the newest students registered in this visit, newest first, the name of the one that the visitor has just saved, if any, and what to do when they want to register one. */
interface StudentListPageProps {
  schoolName: string;
  students: readonly DrawnStudent[];
  savedName?: string;
  onRegister: () => void;
}

/** The page with the students that the visitor registered in the school. */
export default class StudentListPage extends LocalizedComponent<StudentListPageProps> {
  /** The page, to move the focus to its title. */
  private readonly page = createRef<SimulationPage>();

  /** Move the keyboard focus to the title, because this page replaces the one with the button that the visitor pressed to open it. */
  componentDidMount() {
    this.page.current?.focusTitle();
  }

  /** Render the list of students and the button to register another one, as wide as the page on phones and as its label on wider screens, or, if there are none, the offer to register one. */
  private renderStudents() {
    const { schoolName, students, onRegister } = this.props;
    if (students.length === 0) {
      return <NoStudents schoolName={schoolName} onRegister={onRegister} />;
    }
    return (
      <>
        <ul className="mt-5 flex flex-col gap-3">
          {students.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </ul>
        <div className="mt-6 sm:w-fit">
          <PrimaryButton type="button" onClick={onRegister}>
            {this.copy.studentRegisterAnother}
          </PrimaryButton>
        </div>
      </>
    );
  }

  /** Render the page of the simulation, without the notice, with the drawing of the school and its students and the message that a student was saved, if one was, above the students, in the full width. */
  render() {
    const { schoolName, students, savedName } = this.props;
    const { studentListHeading, studentSaved } = this.copy;
    return (
      <SimulationPage
        ref={this.page}
        heading={studentListHeading(schoolName)}
        noticeHidden
        drawingPlace="above"
        drawing={
          <SchoolStudentsIllustration
            schoolName={schoolName}
            students={students}
          />
        }
      >
        {savedName !== undefined && (
          <SavedMessage>{studentSaved(savedName)}</SavedMessage>
        )}
        {this.renderStudents()}
      </SimulationPage>
    );
  }
}
