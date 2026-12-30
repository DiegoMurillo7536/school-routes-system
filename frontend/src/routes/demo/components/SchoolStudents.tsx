import { Component } from "react";
import { type DrawnStudent } from "@/routes/demo/components/StudentCard";
import StudentListPage from "@/routes/demo/components/StudentListPage";
import StudentRegistration from "@/routes/demo/components/StudentRegistration";
import { StudentListLimit, StudentLooks } from "@/routes/demo/constants";
import { type CreatedSchool } from "@/routes/demo/services/SchoolsApi";
import { type SavedStudent } from "@/routes/demo/services/StudentsApi";

/** What the component needs: the school that the students belong to and, if the visitor chose an existing one, its newest students, newest first. */
interface SchoolStudentsProps {
  school: CreatedSchool;
  loadedStudents?: readonly SavedStudent[];
}

/** The state of SchoolStudents: the newest students of the school, newest first, whether the visitor is registering one, and the name of the one they have just saved, or undefined if they have not. */
interface SchoolStudentsState {
  students: DrawnStudent[];
  registering: boolean;
  savedName?: string;
}

/** Keeps the newest students of the school and shows either the form to register one, where the visitor starts if the school is new, or the page with all of them, where they start if it already existed. */
export default class SchoolStudents extends Component<
  SchoolStudentsProps,
  SchoolStudentsState
> {
  state: SchoolStudentsState = {
    // From the oldest to the newest, as if they were registered in this visit.
    students: (this.props.loadedStudents ?? []).reduceRight<DrawnStudent[]>(
      SchoolStudents.withNewest,
      [],
    ),
    registering: this.props.loadedStudents === undefined,
  };

  /** Open the form, which starts empty because it is put on the page again, and forget the student saved before, so that its message does not come back. */
  private readonly openForm = () => {
    this.setState({ registering: true, savedName: undefined });
  };

  /** Leave the form, along with what was typed in it, and show the students. */
  private readonly leaveForLater = () => {
    this.setState({ registering: false });
  };

  /** Put the student just saved, with the look it had on the card, before the others and show the newest ones. */
  private readonly addStudent = (student: SavedStudent) => {
    this.setState(({ students }) => ({
      students: SchoolStudents.withNewest(students, student),
      registering: false,
      savedName: student.name,
    }));
  };

  /** Return the students with a new one, which takes the next look, before the others, without those over the limit. */
  private static withNewest(
    this: void,
    students: readonly DrawnStudent[],
    student: SavedStudent,
  ): DrawnStudent[] {
    return [
      { ...student, look: SchoolStudents.nextLook(students) },
      ...students,
    ].slice(0, StudentListLimit.MAX_STUDENTS);
  }

  /** Return the look of the next student to register after those, which are newest first. */
  private static nextLook(students: readonly DrawnStudent[]) {
    return StudentLooks.after(students.at(0)?.look);
  }

  /** Render the form or the page with the students. */
  render() {
    const { school } = this.props;
    const { students, registering, savedName } = this.state;
    return registering ? (
      <StudentRegistration
        school={school}
        look={SchoolStudents.nextLook(students)}
        onSaved={this.addStudent}
        onLater={this.leaveForLater}
      />
    ) : (
      <StudentListPage
        schoolName={school.name}
        students={students}
        savedName={savedName}
        onRegister={this.openForm}
      />
    );
  }
}
