import { createRef, type ReactNode } from "react";
import NoStudents from "@/routes/demo/components/NoStudents";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SavedMessage from "@/routes/demo/components/SavedMessage";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import StudentCard from "@/routes/demo/components/StudentCard";
import { type DrawnStudent } from "@/routes/demo/utils/DrawnStudents";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page needs: the name of the school or of the company, its newest students, newest first, their drawing, the name of the one that the visitor has just saved, if any, what to do when they want to register one and, only for a company, when they want to see its buses. */
interface StudentListPageProps {
  ownerName: string;
  students: readonly DrawnStudent[];
  drawing: ReactNode;
  savedName?: string;
  onRegister: () => void;
  onSeeBuses?: () => void;
}

/** The page with the newest students of a school or of a company. */
export default class StudentListPage extends LocalizedComponent<StudentListPageProps> {
  /** The page, to move the focus to its title. */
  private readonly page = createRef<SimulationPage>();

  /** Move the keyboard focus to the title, because this page replaces the one with the button that the visitor pressed to open it. */
  componentDidMount() {
    this.page.current?.focusTitle();
  }

  /** Render the button to see the buses, if the page has it. */
  private renderSeeBuses() {
    const { onSeeBuses } = this.props;
    return (
      onSeeBuses && (
        <div className="flex grow *:grow">
          <SecondaryButton type="button" onClick={onSeeBuses}>
            {this.copy.studentSeeBuses}
          </SecondaryButton>
        </div>
      )
    );
  }

  /** Render the list of students or, if there are none, the offer to register one, and the buttons, which fill their rows on phones and are as wide as their labels on wider screens. */
  private renderStudents() {
    const { ownerName, students, onRegister } = this.props;
    if (students.length === 0) {
      return (
        <>
          <NoStudents ownerName={ownerName} onRegister={onRegister} />
          <div className="mt-6 flex sm:w-fit">{this.renderSeeBuses()}</div>
        </>
      );
    }
    return (
      <>
        <ul className="mt-5 flex flex-col gap-3">
          {students.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3 sm:w-fit">
          <div className="grow">
            <PrimaryButton type="button" onClick={onRegister}>
              {this.copy.studentRegisterAnother}
            </PrimaryButton>
          </div>
          {this.renderSeeBuses()}
        </div>
      </>
    );
  }

  /** Render the page of the simulation, without the notice, with the drawing of the students and the message that a student was saved, if one was, above the students, in the full width. */
  render() {
    const { ownerName, drawing, savedName } = this.props;
    const { studentListHeading, studentSaved } = this.copy;
    return (
      <SimulationPage
        ref={this.page}
        heading={studentListHeading(ownerName)}
        noticeHidden
        drawingPlace="above"
        drawing={drawing}
      >
        {savedName !== undefined && (
          <SavedMessage>{studentSaved(savedName)}</SavedMessage>
        )}
        {this.renderStudents()}
      </SimulationPage>
    );
  }
}
