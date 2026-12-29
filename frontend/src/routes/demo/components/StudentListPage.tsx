import { createRef } from "react";
import SavedMessage from "@/routes/demo/components/SavedMessage";
import SchoolStudentsIllustration from "@/routes/demo/components/SchoolStudentsIllustration";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import StudentCard from "@/routes/demo/components/StudentCard";
import { type SavedStudent } from "@/routes/demo/services/StudentsApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page needs: the name of the school, the students registered in this visit, newest first, and the name of the one that the visitor has just saved. */
interface StudentListPageProps {
  schoolName: string;
  students: readonly SavedStudent[];
  savedName: string;
}

/** The page with the students that the visitor registered in the school. */
export default class StudentListPage extends LocalizedComponent<StudentListPageProps> {
  /** The page, to move the focus to its title. */
  private readonly page = createRef<SimulationPage>();

  /** Move the keyboard focus to the title, because this page replaces the one with the button that the visitor pressed to open it. */
  componentDidMount() {
    this.page.current?.focusTitle();
  }

  /** Render the page of the simulation, without the notice, with the drawing of the school and its students and the message that a student was saved above the list, in the full width. */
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
        <SavedMessage>{studentSaved(savedName)}</SavedMessage>
        <ul className="mt-5 flex flex-col gap-3">
          {students.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </ul>
      </SimulationPage>
    );
  }
}
